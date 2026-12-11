\set ON_ERROR_STOP on
begin;
insert into auth.users(id) values('a1000000-0000-0000-0000-000000000001'),('a1000000-0000-0000-0000-000000000002');
insert into public.profiles(id,display_name,mascot) values
 ('a1000000-0000-0000-0000-000000000001','Notice A','fox'),
 ('a1000000-0000-0000-0000-000000000002','Notice B','dog');
set local role authenticated;
select set_config('request.jwt.claim.sub','a1000000-0000-0000-0000-000000000001',true);
select public.dismiss_app_announcement('2026-12-11-independent-challenge-fox');
select public.dismiss_app_announcement('2026-12-11-independent-challenge-fox');
do $$ begin
 if (select count(*) from public.app_announcement_reads) <> 1 then raise exception 'Duplicate read'; end if;
 begin
  perform public.dismiss_app_announcement('unknown-version');
  raise exception 'Unknown version accepted';
 exception when invalid_parameter_value then null; end;
 begin
  delete from public.app_announcement_reads;
  raise exception 'Direct write allowed';
 exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','a1000000-0000-0000-0000-000000000002',true);
do $$ begin
 if exists(select 1 from public.app_announcement_reads) then raise exception 'Read state leaked or dismissed for partner'; end if;
end $$;
select public.dismiss_app_announcement('2026-12-11-independent-challenge-fox');
reset role;
do $$ begin
 if (select count(*) from public.app_announcement_reads where version='2026-12-11-independent-challenge-fox' and user_id in ('a1000000-0000-0000-0000-000000000001','a1000000-0000-0000-0000-000000000002')) <> 2 then raise exception 'Read state not individual'; end if;
end $$;
set local role anon;
do $$ begin
 begin
  perform public.dismiss_app_announcement('2026-12-11-independent-challenge-fox');
  raise exception 'Anonymous dismissal allowed';
 exception when insufficient_privilege then null; end;
end $$;
rollback;
