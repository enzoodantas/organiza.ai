-- Challenge marks are an independent cumulative goal, never a cash reservation.
-- Historical contributions and their original account references remain intact.
alter table public.contributions alter column source_account_id drop not null;

-- Explicit reconciliations are neither income nor expense. Client writes stay closed.
create table public.account_balance_adjustments (
  id uuid primary key default gen_random_uuid(),
  relationship_id uuid not null references public.relationships(id),
  account_id uuid not null,
  before_cents bigint not null,
  after_cents bigint not null check(after_cents between 0 and 10000000000),
  delta_cents bigint not null check(delta_cents between -10000000000 and 10000000000),
  reason text not null check(length(btrim(reason)) between 1 and 240),
  idempotency_key uuid not null,
  created_at timestamptz not null default now(),
  check(before_cents + delta_cents = after_cents),
  foreign key(relationship_id, account_id) references public.accounts(relationship_id, id),
  unique(relationship_id, idempotency_key)
);
alter table public.account_balance_adjustments enable row level security;
revoke all on public.account_balance_adjustments from public, anon, authenticated;
grant select on public.account_balance_adjustments to authenticated;
create policy balance_adjustment_read on public.account_balance_adjustments for select to authenticated
  using(private.is_member(relationship_id));
create trigger balance_adjustment_audit after insert or update or delete on public.account_balance_adjustments
  for each row execute function private.audit_change();

create or replace function private.account_position(target_account uuid)
returns table(balance_cents numeric, reserved_cents numeric, available_cents numeric)
language sql stable security definer set search_path = '' as $$
  with opening as (
    select coalesce(sum(b.amount_cents),0)::numeric as amount from public.account_opening_balances b where b.account_id=target_account
  ), movements as (
    select coalesce(sum(case when e.destination_account_id=target_account then e.amount_cents::numeric
      when e.source_account_id=target_account then -e.amount_cents::numeric else 0 end),0) as amount
    from public.financial_entries e where e.reversed_at is null
      and (e.source_account_id=target_account or e.destination_account_id=target_account)
  ), adjustments as (
    select coalesce(sum(b.delta_cents),0)::numeric as amount from public.account_balance_adjustments b where b.account_id=target_account
  )
  -- Retain the result shape for existing callers; challenge never reserves cash.
  select opening.amount+movements.amount+adjustments.amount,0::numeric,
    opening.amount+movements.amount+adjustments.amount from opening,movements,adjustments;
$$;

create function public.mark_challenge_number(
  target_relationship uuid,target_campaign uuid,selected_slot integer,request_key uuid
) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare actor uuid; old_item public.contributions%rowtype; created_id uuid;
begin
  actor := private.active_financial_member(target_relationship);
  if selected_slot is null or selected_slot not between 1 and 200 or request_key is null then
    raise exception 'Número ou requisição inválidos.' using errcode='22023';
  end if;
  -- A campaign lock serializes both duplicate numbers and retries, even without accounts.
  perform 1 from public.campaigns where id=target_campaign and relationship_id=target_relationship
    and rules='{"type":"number_grid","min":1,"max":200,"unit_cents":100}'::jsonb for update;
  if not found then raise exception 'Desafio inválido.' using errcode='22023'; end if;
  select * into old_item from public.contributions where relationship_id=target_relationship and idempotency_key=request_key;
  if found then
    if (old_item.participant_id,old_item.campaign_id,old_item.slot,old_item.amount_cents)
      is not distinct from (actor,target_campaign,selected_slot,selected_slot::bigint*100) then return old_item.id; end if;
    raise exception 'Chave de requisição reutilizada com dados diferentes.' using errcode='23505';
  end if;
  insert into public.contributions(relationship_id,campaign_id,participant_id,source_account_id,slot,amount_cents,idempotency_key)
    values(target_relationship,target_campaign,actor,null,selected_slot,selected_slot::bigint*100,request_key) returning id into created_id;
  return created_id;
end $$;

-- Older deployed clients can still submit safely; the obsolete account is ignored.
create or replace function public.reserve_number(target_relationship uuid,target_campaign uuid,source_id uuid,selected_slot integer,request_key uuid)
returns uuid language sql volatile security definer set search_path = '' as $$
  select public.mark_challenge_number(target_relationship,target_campaign,selected_slot,request_key);
$$;

create or replace function public.reverse_number(contribution_id uuid) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare item public.contributions%rowtype;
begin
  select * into item from public.contributions where id=contribution_id;
  if not found then raise exception 'Número não encontrado.' using errcode='02000'; end if;
  perform private.active_financial_member(item.relationship_id);
  -- The challenge is shared; either active participant can undo a mark with history.
  perform 1 from public.campaigns where id=item.campaign_id for update;
  select * into item from public.contributions where id=contribution_id for update;
  if item.reversed_at is not null then return item.id; end if;
  update public.contributions set reversed_at=now(),reversed_by=auth.uid() where id=item.id;
  return item.id;
end $$;
revoke all on function public.mark_challenge_number(uuid,uuid,integer,uuid) from public,anon,authenticated;
grant execute on function public.mark_challenge_number(uuid,uuid,integer,uuid) to authenticated;
revoke all on function private.account_position(uuid) from public,anon,authenticated;
