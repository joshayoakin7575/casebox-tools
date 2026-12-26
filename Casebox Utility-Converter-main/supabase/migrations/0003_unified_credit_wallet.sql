-- Unified credit wallet and electricity rewards.
-- Reward calculation is intentionally supplied by the verified electricity backend
-- until the commercial formula is formally approved.

create type public.credit_source as enum ('free', 'subscription_base', 'subscription_bonus', 'electricity_reward', 'purchased_topup', 'admin');

create table public.credit_allocations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source public.credit_source not null,
  granted_credits integer not null check (granted_credits > 0),
  consumed_credits integer not null default 0 check (consumed_credits >= 0 and consumed_credits <= granted_credits),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create table public.electricity_rewards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  purchase_reference text not null unique,
  purchase_amount numeric(14,2) not null check (purchase_amount >= 0),
  commission_amount numeric(14,2),
  reward_credits integer not null check (reward_credits > 0),
  created_at timestamptz not null default now()
);

create index credit_allocations_user_expiry_idx on public.credit_allocations(user_id, expires_at);
create index electricity_rewards_user_created_idx on public.electricity_rewards(user_id, created_at);

alter table public.credit_allocations enable row level security;
alter table public.electricity_rewards enable row level security;

create policy "credit_allocations_select_own" on public.credit_allocations for select using (user_id = auth.uid());
create policy "electricity_rewards_select_own" on public.electricity_rewards for select using (user_id = auth.uid());

create or replace function public.apply_electricity_reward(
  p_user_id uuid,
  p_purchase_reference text,
  p_purchase_amount numeric,
  p_commission_amount numeric,
  p_reward_credits integer
)
returns public.electricity_rewards
language plpgsql
security definer
set search_path = public
as $$
declare
  reward public.electricity_rewards;
begin
  if p_user_id is null or nullif(trim(p_purchase_reference), '') is null then
    raise exception 'User and purchase reference are required';
  end if;
  if p_purchase_amount < 0 or p_reward_credits <= 0 then
    raise exception 'Invalid purchase or reward values';
  end if;

  insert into public.electricity_rewards(user_id, purchase_reference, purchase_amount, commission_amount, reward_credits)
  values (p_user_id, trim(p_purchase_reference), p_purchase_amount, p_commission_amount, p_reward_credits)
  on conflict (purchase_reference) do nothing
  returning * into reward;

  if reward.id is null then
    select * into reward from public.electricity_rewards where purchase_reference = trim(p_purchase_reference);
    return reward;
  end if;

  insert into public.credit_allocations(user_id, source, granted_credits, expires_at, metadata)
  values (p_user_id, 'electricity_reward', p_reward_credits, now() + interval '32 days',
    jsonb_build_object('purchase_reference', trim(p_purchase_reference), 'purchase_amount', p_purchase_amount, 'commission_amount', p_commission_amount));

  -- Extend only currently usable allocations. Expired and fully consumed balances stay unchanged.
  update public.credit_allocations
  set expires_at = now() + interval '32 days'
  where user_id = p_user_id
    and expires_at > now()
    and consumed_credits < granted_credits;

  return reward;
end;
$$;

revoke all on function public.apply_electricity_reward(uuid,text,numeric,numeric,integer) from public, anon, authenticated;
grant execute on function public.apply_electricity_reward(uuid,text,numeric,numeric,integer) to service_role;
