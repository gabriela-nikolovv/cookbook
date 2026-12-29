-- Recipe notes, and "part" blocks (Day 1, Marinade) that split the cooking steps.
begin;

alter table public.recipes add column notes text;

alter table public.cooking_blocks drop constraint cooking_blocks_type_check;
alter table public.cooking_blocks add constraint cooking_blocks_type_check
  check (type in ('instruction', 'note', 'warning', 'image', 'part'));

-- As before, with the notes added.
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
    base := coalesce(nullif(btrim(regexp_replace(lower(recipe ->> 'title'), '[[:space:][:punct:]]+', '-', 'g'), '-'), ''), 'recipe');
    result := base;
    while exists (select 1 from public.recipes where slug = result) loop
      n := n + 1;
      result := base || '-' || n;
    end loop;
  end if;

  insert into public.recipes (id, title, slug, description, category, cover_image_path,
    preparation_time, cooking_time, servings, difficulty, status, notes)
  values (rid, btrim(recipe ->> 'title'), result, nullif(btrim(recipe ->> 'description'), ''),
    recipe ->> 'category', recipe ->> 'cover_image_path', (recipe ->> 'preparation_time')::integer,
    (recipe ->> 'cooking_time')::integer, (recipe ->> 'servings')::integer,
    nullif(btrim(recipe ->> 'difficulty'), ''), recipe ->> 'status',
    nullif(btrim(recipe ->> 'notes'), ''))
  on conflict (id) do update set
    title = excluded.title, description = excluded.description, category = excluded.category,
    cover_image_path = excluded.cover_image_path, preparation_time = excluded.preparation_time,
    cooking_time = excluded.cooking_time, servings = excluded.servings,
    difficulty = excluded.difficulty, status = excluded.status, notes = excluded.notes;

  delete from public.recipe_tags where recipe_id = rid;
  insert into public.recipe_tags (recipe_id, tag_id)
  select rid, value::uuid from jsonb_array_elements_text(recipe -> 'tag_ids');

  delete from public.ingredients where recipe_id = rid;
  insert into public.ingredients (recipe_id, name, quantity, unit, description, position)
  select rid, btrim(i ->> 'name'), nullif(btrim(i ->> 'quantity'), ''), nullif(btrim(i ->> 'unit'), ''),
    nullif(btrim(i ->> 'description'), ''), n_ - 1
  from jsonb_array_elements(recipe -> 'ingredients') with ordinality as list (i, n_);

  delete from public.cooking_blocks where recipe_id = rid;
  insert into public.cooking_blocks (recipe_id, type, content, position)
  select rid, b ->> 'type', b -> 'content', n_ - 1
  from jsonb_array_elements(recipe -> 'cooking_blocks') with ordinality as list (b, n_);

  return result;
end $$;

commit;
