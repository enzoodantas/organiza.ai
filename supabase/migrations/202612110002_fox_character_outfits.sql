-- Extend existing preference and cosmetic catalog; no change to balances/rewards.
insert into public.mascot_species(id,display_name) values ('fox','Raposinha');
insert into public.mascot_items(id,name,slot,price) values
 ('dress_belle','Vestido da Bela','outfit',8),
 ('suit_wolverine','Traje do Wolverine','outfit',8),
 ('mickey_classic','Roupa do Mickey','outfit',6);
