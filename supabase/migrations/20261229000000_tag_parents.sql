-- Puts tags under the ones they belong to, like Chicken under Meat.
-- Matched by address, so a tag that was deleted or renamed is simply left out.
update public.tags as child
set parent_id = parent.id
from (values
  ('cake', 'dessert'),
  ('cookies', 'dessert'),
  ('potatoes', 'vegetables'),
  ('mushrooms', 'vegetables')
) as link (child_slug, parent_slug)
join public.tags as parent on parent.slug = link.parent_slug
where child.slug = link.child_slug;
