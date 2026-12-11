-- Run on a disposable local Supabase only. Every fixture rolls back.
\set ON_ERROR_STOP on
begin;
insert into auth.users(id) values
 ('81000000-0000-0000-0000-000000000001'),
 ('81000000-0000-0000-0000-000000000002'),
 ('81000000-0000-0000-0000-000000000003');
insert into public.profiles(id, display_name, mascot) values
 ('81000000-0000-0000-0000-000000000001', 'Depositor A', 'rabbit'),
 ('81000000-0000-0000-0000-000000000002', 'Depositor B', 'alligator'),
 ('81000000-0000-0000-0000-000000000003', 'Unrelated', 'cat');
insert into public.relationships(id, name) values ('82000000-0000-0000-0000-000000000001', 'Synthetic deposits');
insert into public.relationship_members(relationship_id, user_id) values
 ('82000000-0000-0000-0000-000000000001', '81000000-0000-0000-0000-000000000001'),
 ('82000000-0000-0000-0000-000000000001', '81000000-0000-0000-0000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub', '81000000-0000-0000-0000-000000000001', true);
do $$
declare rel uuid := '82000000-0000-0000-0000-000000000001';
  account uuid; campaign uuid; first_id uuid; request uuid := gen_random_uuid();
begin
  if (select count(*) from public.mascot_items where id in ('sweater_sage','sweater_rose','overalls','sun_hat','party_hat','hoodie_lavender','raincoat_yellow','pajamas_stars','dress_sunflower','beret_sage','beanie_rose')) <> 11 then raise exception 'Expected eleven cosmetics'; end if;
  perform public.select_mascot('alligator');
  perform public.select_mascot('rabbit');
  account := public.create_financial_account(rel, 'Synthetic deposits', 'shared', 0, current_date, gen_random_uuid());
  campaign := public.ensure_number_campaign(rel);
  perform public.record_financial_entry(rel, 'income', 100000, null, account, 'Synthetic funding', current_date, gen_random_uuid());
  if exists(select 1 from public.mascot_wallets where user_id = auth.uid() and coins <> 0) then
    raise exception 'An income or opening balance awarded coins';
  end if;
  first_id := public.reserve_number(rel, campaign, account, 1, request);
  if first_id <> public.reserve_number(rel, campaign, account, 1, request) then raise exception 'Retry duplicated deposit'; end if;
  if (select coins from public.mascot_wallets where user_id = auth.uid()) <> 1 then raise exception 'Retry duplicated coin'; end if;
  perform public.reserve_number(rel, campaign, account, 200, gen_random_uuid());
  if (select coins from public.mascot_wallets where user_id = auth.uid()) <> 2 then raise exception 'Reward depends on amount'; end if;
  begin
    perform public.reserve_number(rel, campaign, account, 200, gen_random_uuid());
    raise exception 'Duplicate active slot accepted';
  exception when unique_violation then null; end;
  begin
    perform public.reserve_number(rel, campaign, account, 201, gen_random_uuid());
    raise exception 'Invalid slot accepted';
  exception when invalid_parameter_value then null; end;
  if (select coins from public.mascot_wallets where user_id = auth.uid()) <> 2 then raise exception 'Rejected deposit awarded coin'; end if;
  perform public.reserve_number(rel, campaign, account, 2, gen_random_uuid());
  if not public.buy_mascot_item('hoodie_lavender') then raise exception 'New outfit unavailable'; end if;
  perform public.equip_mascot_item('hoodie_lavender', true);
  -- Reversal remains possible after spending the reward; no negative wallet.
  perform public.reverse_number(first_id);
  perform public.reverse_number(first_id);
  perform public.reserve_number(rel, campaign, account, 1, gen_random_uuid());
  if (select coins from public.mascot_wallets where user_id = auth.uid()) <> 0 then raise exception 'Reverse/recreate minted coins'; end if;
  if (select count(*) from public.reward_events where user_id = auth.uid() and event_type = 'challenge_deposit') <> 3 then
    raise exception 'Canonical rewards duplicated';
  end if;
  begin
    insert into public.reward_events(relationship_id, user_id, event_type, source_key, rule_version, xp, virtual_coins)
    values(rel, auth.uid(), 'challenge_deposit', 'forged', 2, 0, 100);
    raise exception 'Client can mint coins';
  exception when insufficient_privilege then null; end;
  begin
    perform private.reward_challenge_deposit();
    raise exception 'Client can invoke trigger';
  exception when insufficient_privilege then null; end;
  -- Free the canonical number for a genuinely different participant.
  perform public.reverse_number((select id from public.contributions where campaign_id = campaign and slot = 1 and reversed_at is null));
end $$;

select set_config('request.jwt.claim.sub', '81000000-0000-0000-0000-000000000002', true);
do $$
declare rel uuid := '82000000-0000-0000-0000-000000000001'; account uuid; campaign uuid;
begin
  select id into account from public.accounts where relationship_id = rel;
  select id into campaign from public.campaigns where relationship_id = rel;
  perform public.reserve_number(rel, campaign, account, 1, gen_random_uuid());
  if (select coins from public.mascot_wallets where user_id = auth.uid()) <> 1 then raise exception 'Peer did not get own coin'; end if;
  if (select coins from public.mascot_wallets where user_id = '81000000-0000-0000-0000-000000000001') <> 0 then raise exception 'Peer credited wrong wallet'; end if;
end $$;

select set_config('request.jwt.claim.sub', '81000000-0000-0000-0000-000000000003', true);
do $$ begin
  if exists(select 1 from public.reward_events) or exists(select 1 from public.mascot_wallets) then raise exception 'Unrelated user read rewards'; end if;
  begin
    perform public.ensure_number_campaign('82000000-0000-0000-0000-000000000001');
    raise exception 'Unrelated user entered challenge';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
