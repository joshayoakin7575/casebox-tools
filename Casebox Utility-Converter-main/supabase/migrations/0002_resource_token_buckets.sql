create table if not exists public.resource_token_buckets (
  subject_key text not null,
  app_id text not null,
  scope text not null,
  capacity integer not null check (capacity > 0),
  remaining integer not null check (remaining >= 0),
  reload_at timestamptz not null,
  updated_at timestamptz not null default now(),
  primary key (subject_key, app_id, scope)
);

alter table public.resource_token_buckets enable row level security;

-- Called only with the service-role key from trusted application servers.
create or replace function public.use_resource_tokens(
  p_subject_key text,
  p_app_id text,
  p_scope text,
  p_cost integer,
  p_capacity integer,
  p_window_seconds integer,
  p_consume boolean default true
)
returns table (
  allowed boolean,
  capacity integer,
  remaining integer,
  used integer,
  reload_at timestamptz,
  retry_after_seconds integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_bucket public.resource_token_buckets%rowtype;
  requested integer := greatest(p_cost, 0);
  can_spend boolean;
begin
  if p_subject_key is null or length(p_subject_key) < 3 then
    raise exception 'A valid token subject is required';
  end if;
  if p_capacity < 1 or p_window_seconds < 1 then
    raise exception 'Capacity and window must be positive';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_subject_key || ':' || p_app_id || ':' || p_scope, 0));
  select * into current_bucket
  from public.resource_token_buckets b
  where b.subject_key = p_subject_key and b.app_id = p_app_id and b.scope = p_scope
  for update;

  if not found or current_bucket.reload_at <= now() then
    insert into public.resource_token_buckets(subject_key, app_id, scope, capacity, remaining, reload_at)
    values (p_subject_key, p_app_id, p_scope, p_capacity, p_capacity, now() + make_interval(secs => p_window_seconds))
    on conflict (subject_key, app_id, scope) do update set
      capacity = excluded.capacity,
      remaining = excluded.remaining,
      reload_at = excluded.reload_at,
      updated_at = now()
    returning * into current_bucket;
  elsif current_bucket.capacity <> p_capacity then
    update public.resource_token_buckets b set
      capacity = p_capacity,
      remaining = least(current_bucket.remaining, p_capacity),
      updated_at = now()
    where b.subject_key = p_subject_key and b.app_id = p_app_id and b.scope = p_scope
    returning * into current_bucket;
  end if;

  can_spend := current_bucket.remaining >= requested;
  if p_consume and requested > 0 and can_spend then
    update public.resource_token_buckets b set
      remaining = b.remaining - requested,
      updated_at = now()
    where b.subject_key = p_subject_key and b.app_id = p_app_id and b.scope = p_scope
    returning * into current_bucket;
  end if;

  return query select
    (not p_consume or can_spend or requested = 0),
    current_bucket.capacity,
    current_bucket.remaining,
    current_bucket.capacity - current_bucket.remaining,
    current_bucket.reload_at,
    greatest(ceil(extract(epoch from (current_bucket.reload_at - now())))::integer, 0);
end;
$$;

revoke all on function public.use_resource_tokens(text,text,text,integer,integer,integer,boolean) from public, anon, authenticated;
grant execute on function public.use_resource_tokens(text,text,text,integer,integer,integer,boolean) to service_role;
