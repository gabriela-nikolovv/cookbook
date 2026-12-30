-- Extra photos of a recipe, shown after the cover photo on its page.
begin;

alter table public.recipes add column gallery text[] not null default '{}';

-- As before, with the extra photos added.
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
    category, cover_image_path, status, gallery)
  values (rid, result,
    nullif(btrim(recipe ->> 'title'), ''), nullif(btrim(recipe ->> 'description'), ''), nullif(btrim(recipe ->> 'notes'), ''),
    nullif(btrim(recipe ->> 'title_bg'), ''), nullif(btrim(recipe ->> 'description_bg'), ''), nullif(btrim(recipe ->> 'notes_bg'), ''),
    recipe ->> 'category', recipe ->> 'cover_image_path', recipe ->> 'status',
    array(select jsonb_array_elements_text(coalesce(recipe -> 'gallery', '[]'))))
  on conflict (id) do update set
    title = excluded.title, description = excluded.description, notes = excluded.notes,
    title_bg = excluded.title_bg, description_bg = excluded.description_bg, notes_bg = excluded.notes_bg,
    category = excluded.category, cover_image_path = excluded.cover_image_path, status = excluded.status, gallery = excluded.gallery;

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
