-- Give every piece its own price. Everyday items cost less than character costumes.
update public.mascot_items as item
set price = pricing.price
from (values
  ('hoodie_lavender', 3),
  ('beret_sage', 4),
  ('sweater_sage', 5),
  ('sweater_rose', 6),
  ('beanie_rose', 7),
  ('sun_hat', 8),
  ('raincoat_yellow', 9),
  ('overalls', 10),
  ('pajamas_stars', 11),
  ('party_hat', 12),
  ('dress_sunflower', 13),
  ('mickey_classic', 14),
  ('braid_rapunzel', 15),
  ('dress_belle', 16),
  ('suit_wolverine', 17),
  ('dress_rapunzel', 18)
) as pricing(id, price)
where item.id = pricing.id;

create unique index mascot_items_distinct_price on public.mascot_items (price);
