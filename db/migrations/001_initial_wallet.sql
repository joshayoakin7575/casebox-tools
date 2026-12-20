create extension if not exists pgcrypto;

create table if not exists users (
  clerk_user_id text primary key,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists credit_allocations (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null references users(clerk_user_id),
  source text not null check (source in ('free','subscription_base','subscription_bonus','electricity_reward','purchased_topup','admin')),
  granted_credits integer not null check (granted_credits > 0),
  consumed_credits integer not null default 0 check (consumed_credits >= 0 and consumed_credits <= granted_credits),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create table if not exists electricity_rewards (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null references users(clerk_user_id),
  purchase_reference text not null unique,
  purchase_amount numeric(14,2) not null check (purchase_amount >= 0),
  commission_amount numeric(14,2),
  reward_credits integer not null check (reward_credits > 0),
  created_at timestamptz not null default now()
);

create index if not exists credit_allocations_user_expiry_idx on credit_allocations(clerk_user_id, expires_at);
create index if not exists electricity_rewards_user_created_idx on electricity_rewards(clerk_user_id, created_at);

create or replace function apply_electricity_reward(p_user_id text, p_reference text, p_amount numeric, p_commission numeric, p_credits integer)
returns electricity_rewards language plpgsql as $$
declare r electricity_rewards;
begin
  insert into electricity_rewards(clerk_user_id,purchase_reference,purchase_amount,commission_amount,reward_credits)
  values(p_user_id,trim(p_reference),p_amount,p_commission,p_credits)
  on conflict (purchase_reference) do nothing returning * into r;
  if r.id is null then select * into r from electricity_rewards where purchase_reference=trim(p_reference); return r; end if;
  insert into credit_allocations(clerk_user_id,source,granted_credits,expires_at,metadata)
  values(p_user_id,'electricity_reward',p_credits,now()+interval '32 days',jsonb_build_object('purchase_reference',trim(p_reference),'purchase_amount',p_amount,'commission_amount',p_commission));
  update credit_allocations set expires_at=now()+interval '32 days'
  where clerk_user_id=p_user_id and expires_at>now() and consumed_credits<granted_credits;
  return r;
end; $$;
