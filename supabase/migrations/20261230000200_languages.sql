-- English and Bulgarian. A recipe may have either or both; the other shows as "Coming soon".
begin;

alter table public.recipes drop constraint recipes_title_check;
alter table public.recipes
  alter column title drop not null,
  add column title_bg text,
  add column description_bg text,
  add column notes_bg text,
  add constraint recipes_some_title check (coalesce(btrim(title), '') <> '' or coalesce(btrim(title_bg), '') <> '');

alter table public.ingredients add column language text not null default 'en' check (language in ('en', 'bg'));
alter table public.cooking_blocks add column language text not null default 'en' check (language in ('en', 'bg'));

alter table public.tags add column name_bg text;
update public.tags as tag
set name_bg = bg.name
from (values
  ('soup', 'Супи'), ('salad', 'Салати'), ('pasta', 'Паста'), ('bread-dough', 'Хляб и тесто'),
  ('cake', 'Торти и кексове'), ('cookies', 'Бисквити'), ('dessert', 'Десерти'), ('drinks', 'Напитки'),
  ('chicken', 'Пиле'), ('meat', 'Месо'), ('fish', 'Риба'), ('seafood', 'Морски дарове'),
  ('vegetables', 'Зеленчуци'), ('mushrooms', 'Гъби'), ('potatoes', 'Картофи'),
  ('rice', 'Ориз'), ('beans-lentils', 'Боб и леща'), ('eggs', 'Яйца'),
  ('fruit', 'Плодове'), ('nuts', 'Ядки'), ('chocolate', 'Шоколад')
) as bg (slug, name)
where tag.slug = bg.slug;

-- As before, searching in the language shown. Without a search, untranslated recipes are listed too.
drop function public.search_recipes(text, text, text[]);
create function public.search_recipes(
  search text default '',
  category_filter text default null,
  tag_slugs text[] default '{}',
  lang text default 'en'
) returns setof public.recipes
language sql stable set search_path = ''
as $$
  select r.*
  from public.recipes r
  where r.status = 'published'
    and (category_filter is null or r.category = category_filter)
    and (
      btrim(coalesce(search, '')) = ''
      or position(lower(btrim(search)) in lower(coalesce(case when lang = 'bg' then r.title_bg else r.title end, ''))) > 0
      or position(lower(btrim(search)) in lower(coalesce(case when lang = 'bg' then r.description_bg else r.description end, ''))) > 0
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
grant execute on function public.search_recipes(text, text, text[], text) to anon, authenticated;

create or replace function public.save_recipe(recipe jsonb) returns text
language plpgsql set search_path = ''
as $$
declare
  rid uuid := (recipe ->> 'id')::uuid;
  result text;
  base text;
  n integer := 1;
begin
  if not public.is_admin() then
    raise exception 'Not allowed' using errcode = '42501';
  end if;

  -- A recipe keeps its address when it is renamed, so saved links keep working.
  select slug into result from public.recipes where id = rid;
  if result is null then
    base := coalesce(nullif(btrim(regexp_replace(lower(coalesce(
      nullif(btrim(recipe ->> 'title'), ''), recipe ->> 'title_bg')), '[[:space:][:punct:]]+', '-', 'g'), '-'), ''), 'recipe');
    result := base;
    while exists (select 1 from public.recipes where slug = result) loop
      n := n + 1;
      result := base || '-' || n;
    end loop;
  end if;

  insert into public.recipes (id, slug, title, description, notes, title_bg, description_bg, notes_bg,
    category, cover_image_path, status)
  values (rid, result,
    nullif(btrim(recipe ->> 'title'), ''), nullif(btrim(recipe ->> 'description'), ''), nullif(btrim(recipe ->> 'notes'), ''),
    nullif(btrim(recipe ->> 'title_bg'), ''), nullif(btrim(recipe ->> 'description_bg'), ''), nullif(btrim(recipe ->> 'notes_bg'), ''),
    recipe ->> 'category', recipe ->> 'cover_image_path', recipe ->> 'status')
  on conflict (id) do update set
    title = excluded.title, description = excluded.description, notes = excluded.notes,
    title_bg = excluded.title_bg, description_bg = excluded.description_bg, notes_bg = excluded.notes_bg,
    category = excluded.category, cover_image_path = excluded.cover_image_path, status = excluded.status;

  delete from public.recipe_tags where recipe_id = rid;
  insert into public.recipe_tags (recipe_id, tag_id)
  select rid, value::uuid from jsonb_array_elements_text(recipe -> 'tag_ids');

  delete from public.ingredients where recipe_id = rid;
  insert into public.ingredients (recipe_id, language, name, quantity, unit, description, position)
  select rid, i ->> 'language', btrim(i ->> 'name'), nullif(btrim(i ->> 'quantity'), ''), nullif(btrim(i ->> 'unit'), ''),
    nullif(btrim(i ->> 'description'), ''), n_ - 1
  from jsonb_array_elements(recipe -> 'ingredients') with ordinality as list (i, n_);

  delete from public.cooking_blocks where recipe_id = rid;
  insert into public.cooking_blocks (recipe_id, language, type, content, position)
  select rid, b ->> 'language', b ->> 'type', b -> 'content', n_ - 1
  from jsonb_array_elements(recipe -> 'cooking_blocks') with ordinality as list (b, n_);

  return result;
end $$;

commit;
