-- Ready-made tags, and tags that belong under another one: Chicken is also Meat.
begin;

alter table public.tags add column parent_id uuid references public.tags (id) on delete set null;

insert into public.tags (name, slug) values
  ('Soup', 'soup'), ('Salad', 'salad'), ('Pasta', 'pasta'), ('Bread & dough', 'bread-dough'),
  ('Cake', 'cake'), ('Cookies', 'cookies'), ('Dessert', 'dessert'), ('Drinks', 'drinks'),
  ('Chicken', 'chicken'), ('Meat', 'meat'), ('Fish', 'fish'), ('Seafood', 'seafood'),
  ('Vegetables', 'vegetables'), ('Mushrooms', 'mushrooms'), ('Potatoes', 'potatoes'),
  ('Rice', 'rice'), ('Beans & lentils', 'beans-lentils'), ('Eggs', 'eggs'),
  ('Fruit', 'fruit'), ('Nuts', 'nuts'), ('Chocolate', 'chocolate')
on conflict do nothing;

update public.tags set parent_id = (select id from public.tags where slug = 'meat') where slug = 'chicken';

-- As before, a recipe must have ALL the given tags; a tag under it counts too.
create or replace function public.search_recipes(
  search text default '',
  category_filter text default null,
  tag_slugs text[] default '{}'
) returns setof public.recipes
language sql stable set search_path = ''
as $$
  select r.*
  from public.recipes r
  where r.status = 'published'
    and (category_filter is null or r.category = category_filter)
    and (
      position(lower(btrim(coalesce(search, ''))) in lower(r.title)) > 0
      or position(lower(btrim(coalesce(search, ''))) in lower(coalesce(r.description, ''))) > 0
    )
    and not exists (
      select 1 from unnest(tag_slugs) as wanted
      where not exists (
        select 1
        from public.recipe_tags rt
        join public.tags t on t.id = rt.tag_id
        left join public.tags parent on parent.id = t.parent_id
        where rt.recipe_id = r.id and wanted in (t.slug, parent.slug)
      )
    )
  order by r.created_at desc
$$;

commit;
