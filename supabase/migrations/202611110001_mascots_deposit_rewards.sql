-- New species, compatible cosmetics and one coin per canonical challenge deposit.
-- No backfill: existing balances, inventory and XP remain unchanged.
insert into public.mascot_species(id, display_name) values
  ('rabbit', 'Coelhinho'), ('alligator', 'Jacarézinho');

insert into public.mascot_items(id, name, slot, price) values
  ('hoodie_lavender', 'Moletom nuvem', 'outfit', 3),
  ('raincoat_yellow', 'Capa de chuva ensolarada', 'outfit', 4),
  ('pajamas_stars', 'Pijama de estrelinhas', 'outfit', 6),
  ('dress_sunflower', 'Vestido girassol', 'outfit', 8),
  ('beret_sage', 'Boina do jardim', 'hat', 3),
  ('beanie_rose', 'Gorro aconchego', 'hat', 4);

-- Runs in the same transaction as reserve_number, after the account lock.
-- No client RPC can mint coins; retries do not insert another contribution.
create function private.reward_challenge_deposit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare actor uuid;
begin
  if new.reversed_at is not null then return new; end if;
  actor := private.lock_mascot_member();
  if actor <> new.participant_id or not exists (
    select 1 from public.relationship_members m join public.relationships r on r.id = m.relationship_id
    where m.relationship_id = new.relationship_id and m.user_id = actor
      and m.revoked_at is null and r.archived_at is null
  ) then
    raise exception 'Aporte sem participante ativo autorizado.' using errcode = '42501';
  end if;

  -- A canonical slot prevents reverse/recreate loops from farming coins.
  -- Previously issued coins are retained on reversal, even after being spent.
  insert into public.reward_events(relationship_id, user_id, event_type, source_key,
    rule_version, xp, virtual_coins)
  values (new.relationship_id, actor, 'challenge_deposit',
    new.campaign_id::text || ':' || new.slot::text, 2, 0, 1)
  on conflict (relationship_id, user_id, event_type, source_key) do nothing;
  if found then
    update public.mascot_wallets set coins = coins + 1 where user_id = actor;
  end if;
  return new;
end $$;
revoke all on function private.reward_challenge_deposit() from public, anon, authenticated;
create trigger challenge_deposit_reward after insert on public.contributions
  for each row execute function private.reward_challenge_deposit();

-- Keep weekly reviews and their history, but award only XP from now on.
create or replace function public.complete_mascot_review() returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid; week date := date_trunc('week', now() at time zone 'America/Sao_Paulo')::date;
begin
  uid := private.lock_mascot_member();
  if not exists(select 1 from public.monthly_plan_items p join public.relationship_members m
    on m.relationship_id = p.relationship_id and m.user_id = uid and m.revoked_at is null
    where p.active) then
    raise exception 'Prepare ao menos um item ativo no planejamento antes da revisão.' using errcode = '23514';
  end if;
  insert into public.mascot_reviews(user_id, week_start) values (uid, week) on conflict do nothing;
  if not found then return false; end if;
  update public.mascot_wallets set xp = xp + 20 where user_id = uid;
  return true;
end $$;

create or replace function public.buy_mascot_item(target_item text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid; cost integer;
begin
  uid := private.lock_mascot_member();
  select price into cost from public.mascot_items where id = target_item for share;
  if not found then raise exception 'Peça indisponível.' using errcode = '23514'; end if;
  if exists(select 1 from public.mascot_inventory where user_id = uid and item_id = target_item) then return false; end if;
  update public.mascot_wallets set coins = coins - cost where user_id = uid and coins >= cost;
  if not found then raise exception 'Moedas insuficientes. Cada novo aporte no Desafio rende 1 moeda.' using errcode = '23514'; end if;
  insert into public.mascot_inventory(user_id, item_id) values (uid, target_item);
  return true;
end $$;
revoke all on function public.complete_mascot_review(), public.buy_mascot_item(text) from public, anon;
grant execute on function public.complete_mascot_review(), public.buy_mascot_item(text) to authenticated;
