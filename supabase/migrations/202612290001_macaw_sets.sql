insert into public.mascot_species(id, display_name) values ('macaw', 'Arara colorida');

insert into public.mascot_items(id, name, slot, price) values
  ('sailor_set', 'Conjunto Marinheiro', 'outfit', 20),
  ('christmas_set', 'Conjunto de Natal', 'outfit', 21),
  ('starlight_set', 'Conjunto Céu Estrelado', 'outfit', 22);

create or replace function public.dismiss_app_announcement(notice_version text) returns void
language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid());
begin
  if uid is null then raise exception 'Entre na sua conta.' using errcode='42501'; end if;
  if notice_version is null or notice_version not in ('2026-12-11-independent-challenge-fox', 'christmas-2026') then
    raise exception 'Versão de aviso inválida.' using errcode='22023';
  end if;
  insert into public.app_announcement_reads(user_id,version) values(uid,notice_version)
    on conflict do nothing;
end $$;
