-- Local synthetic fixtures; verify real money is independent from all challenge marks.
\set ON_ERROR_STOP on
begin;
insert into auth.users(id) values
 ('91000000-0000-0000-0000-000000000001'),
 ('91000000-0000-0000-0000-000000000002'),
 ('91000000-0000-0000-0000-000000000003');
insert into public.profiles(id,display_name,mascot) values
 ('91000000-0000-0000-0000-000000000001','Challenge A','cat'),
 ('91000000-0000-0000-0000-000000000002','Challenge Peer','dog'),
 ('91000000-0000-0000-0000-000000000003','Challenge Stranger','cat');
insert into public.relationships(id,name) values('92000000-0000-0000-0000-000000000001','Independent test');
insert into public.relationship_members(relationship_id,user_id) values
 ('92000000-0000-0000-0000-000000000001','91000000-0000-0000-0000-000000000001'),
 ('92000000-0000-0000-0000-000000000001','91000000-0000-0000-0000-000000000002');
set local role authenticated;
select set_config('request.jwt.claim.sub','91000000-0000-0000-0000-000000000001',true);
-- Can mark before creating any financial account or cash balance.
select public.mark_challenge_number('92000000-0000-0000-0000-000000000001',
 public.ensure_number_campaign('92000000-0000-0000-0000-000000000001'),200,'93000000-0000-0000-0000-000000000001');
do $$ declare
 rel uuid := '92000000-0000-0000-0000-000000000001';
 account uuid; campaign uuid; mark uuid; movement uuid;
begin
 account := public.create_financial_account(rel,'Livre','individual',40800,current_date,'93000000-0000-0000-0000-000000000002');
 campaign := public.ensure_number_campaign(rel);
 mark := public.mark_challenge_number(rel,campaign,199,'93000000-0000-0000-0000-000000000003');
 if mark <> public.mark_challenge_number(rel,campaign,199,'93000000-0000-0000-0000-000000000003') then raise exception 'Retry duplicated'; end if;
 begin
   perform public.mark_challenge_number(rel,campaign,199,'93000000-0000-0000-0000-000000000004');
   raise exception 'Duplicate slot accepted';
 exception when unique_violation then null; end;
 begin
   perform public.mark_challenge_number(rel,campaign,198,'93000000-0000-0000-0000-000000000003');
   raise exception 'Conflicting retry accepted';
 exception when unique_violation then null; end;
 -- Compatibility calls also cannot reserve or depend on an account.
 perform public.reserve_number(rel,campaign,null,198,'93000000-0000-0000-0000-000000000005');
 if exists(select 1 from public.contributions where relationship_id=rel and source_account_id is not null) then raise exception 'New marks still tied to account'; end if;
 if not exists(select 1 from public.list_account_positions(rel) where account_id=account and balance_cents='40800' and available_cents='40800' and reserved_cents='0') then raise exception 'Challenge changed money'; end if;
 begin
   insert into public.account_balance_adjustments(relationship_id,account_id,before_cents,after_cents,delta_cents,reason,idempotency_key)
   values(rel,account,40800,22378,-18422,'Synthetic reconciliation','93000000-0000-0000-0000-000000000006');
   raise exception 'Direct adjustment allowed';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
insert into public.account_balance_adjustments(relationship_id,account_id,before_cents,after_cents,delta_cents,reason,idempotency_key)
 select a.relationship_id,a.id,40800,22378,-18422,'Synthetic reconciliation','93000000-0000-0000-0000-000000000006'
 from public.accounts a where a.relationship_id='92000000-0000-0000-0000-000000000001';
set local role authenticated;
do $$ declare
 rel uuid := '92000000-0000-0000-0000-000000000001'; account uuid; movement uuid;
begin
 select id into account from public.accounts where relationship_id=rel;
 if not exists(select 1 from public.list_account_positions(rel) where available_cents='22378' and reserved_cents='0') then raise exception 'Confirmed balance not restored'; end if;
 if (select sum(amount_cents) from public.contributions where relationship_id=rel and reversed_at is null) <> 59700 then raise exception 'Challenge sum wrong'; end if;
 -- Cash remains fully spendable, even when the challenge total is much greater.
 movement := public.record_financial_entry(rel,'expense',22000,account,null,'Synthetic outing',current_date,'93000000-0000-0000-0000-000000000007');
 if not exists(select 1 from public.list_account_positions(rel) where available_cents='378') then raise exception 'Expense wrongly constrained'; end if;
 begin
   perform public.record_financial_entry(rel,'expense',1000,account,null,'Too much',current_date,'93000000-0000-0000-0000-000000000008');
   raise exception 'Cash overdraft allowed';
 exception when numeric_value_out_of_range then null; end;
 perform public.reverse_financial_entry(movement);
 if not exists(select 1 from public.list_account_positions(rel) where available_cents='22378') then raise exception 'Expense reversal wrong'; end if;
end $$;
select set_config('request.jwt.claim.sub','91000000-0000-0000-0000-000000000002',true);
do $$ declare mark uuid; begin
 select id into mark from public.contributions where relationship_id='92000000-0000-0000-0000-000000000001' and slot=200;
 perform public.reverse_number(mark);
 perform public.reverse_number(mark);
 if not exists(select 1 from public.list_account_positions('92000000-0000-0000-0000-000000000001') where available_cents='22378') then raise exception 'Undo changed cash'; end if;
 if not exists(select 1 from public.account_balance_adjustments) then raise exception 'Partner cannot see reconciliation'; end if;
end $$;
select set_config('request.jwt.claim.sub','91000000-0000-0000-0000-000000000003',true);
do $$ begin
 if exists(select 1 from public.account_balance_adjustments) then raise exception 'Stranger read adjustments'; end if;
 begin
   perform public.mark_challenge_number('92000000-0000-0000-0000-000000000001',(select id from public.campaigns limit 1),1,gen_random_uuid());
   raise exception 'Stranger marked';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
update public.relationship_members set revoked_at=now() where user_id='91000000-0000-0000-0000-000000000002';
set local role authenticated;
select set_config('request.jwt.claim.sub','91000000-0000-0000-0000-000000000002',true);
do $$ begin
 begin
   perform public.mark_challenge_number('92000000-0000-0000-0000-000000000001',null,1,gen_random_uuid());
   raise exception 'Revoked participant marked';
 exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role anon;
do $$ begin
 begin
   perform public.mark_challenge_number(null,null,1,gen_random_uuid());
   raise exception 'Anonymous marked';
 exception when insufficient_privilege then null; end;
end $$;
rollback;
