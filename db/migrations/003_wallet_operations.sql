create or replace function get_wallet_balance(p_user_id text)
returns table(balance bigint) language sql stable as $$
  select coalesce(sum(granted_credits-consumed_credits),0)::bigint
  from credit_allocations where clerk_user_id=p_user_id and expires_at>now();
$$;

create or replace function reserve_credits(p_user_id text, p_credits integer, p_reference text)
returns bigint language plpgsql as $$
declare remaining integer := p_credits; allocation record; available integer; deducted integer; new_balance bigint;
begin
  if p_credits <= 0 then raise exception 'Credit amount must be positive'; end if;
  for allocation in select * from credit_allocations where clerk_user_id=p_user_id and expires_at>now() and consumed_credits<granted_credits order by expires_at,created_at for update loop
    exit when remaining=0;
    available := allocation.granted_credits-allocation.consumed_credits;
    deducted := least(available,remaining);
    update credit_allocations set consumed_credits=consumed_credits+deducted where id=allocation.id;
    insert into credit_ledger(clerk_user_id,allocation_id,event_type,credits,reference) values(p_user_id,allocation.id,'deduction',-deducted,p_reference);
    remaining := remaining-deducted;
  end loop;
  if remaining>0 then raise exception 'Insufficient credits'; end if;
  select balance into new_balance from get_wallet_balance(p_user_id); return new_balance;
end; $$;
