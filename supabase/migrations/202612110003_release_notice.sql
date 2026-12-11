-- Code for the release displays the notice after deployment; each user dismisses it.
create table public.app_announcement_reads (
  user_id uuid not null references public.profiles(id) on delete cascade,
  version text not null check(length(version) between 1 and 80),
  read_at timestamptz not null default now(),
  primary key(user_id,version)
);
alter table public.app_announcement_reads enable row level security;
revoke all on public.app_announcement_reads from public,anon,authenticated;
grant select on public.app_announcement_reads to authenticated;
create policy announcement_read_own on public.app_announcement_reads for select to authenticated
  using(user_id=(select auth.uid()));
create function public.dismiss_app_announcement(notice_version text) returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid());
begin
  if uid is null then raise exception 'Entre na sua conta.' using errcode='42501'; end if;
  if notice_version is null or notice_version <> '2026-12-11-independent-challenge-fox' then
    raise exception 'Versão de aviso inválida.' using errcode='22023';
  end if;
  insert into public.app_announcement_reads(user_id,version) values(uid,notice_version)
    on conflict do nothing;
end $$;
revoke all on function public.dismiss_app_announcement(text) from public,anon;
grant execute on function public.dismiss_app_announcement(text) to authenticated;
