-- Cookbook: tables, security rules, search and image storage.
-- Runs as one transaction: if anything fails, nothing is changed.
begin;

-- Administrators ------------------------------------------------------------

create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admin_users where user_id = auth.uid()) $$;

-- Recipes -------------------------------------------------------------------

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id),
  title text not null check (btrim(title) <> ''),
  slug text not null unique check (slug <> ''),
  description text,
  category text not null check (category in ('sweet', 'savory')),
  cover_image_path text,
  preparation_time integer check (preparation_time >= 0),
  cooking_time integer check (cooking_time >= 0),
  servings integer check (servings > 0),
  difficulty text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (btrim(name) <> ''),
  slug text not null unique check (slug <> ''),
  created_at timestamptz not null default now()
);
create unique index tags_name_ignoring_case on public.tags (lower(btrim(name)));

create table public.recipe_tags (
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (recipe_id, tag_id)
);
create index recipe_tags_tag_id on public.recipe_tags (tag_id);

create table public.ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  name text not null check (btrim(name) <> ''),
  quantity text,
  unit text,
  description text,
  position integer not null default 0
);
create index ingredients_recipe_id on public.ingredients (recipe_id, position);

-- To support a new block type later, only the check on "type" has to change.
create table public.cooking_blocks (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  type text not null check (type in ('instruction', 'note', 'warning', 'image')),
  content jsonb not null default '{}' check (jsonb_typeof(content) = 'object'),
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index cooking_blocks_recipe_id on public.cooking_blocks (recipe_id, position);

create function public.set_updated_at() returns trigger
language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end $$;

create trigger recipes_updated_at before update on public.recipes
for each row execute function public.set_updated_at();

-- Search: a recipe must have ALL the given tags. Runs with the caller's rights.
create function public.search_recipes(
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
    and (
      select count(*)
      from public.recipe_tags rt
      join public.tags t on t.id = rt.tag_id
      where rt.recipe_id = r.id and t.slug = any (tag_slugs)
    ) = (select count(distinct wanted) from unnest(tag_slugs) as wanted)
  order by r.created_at desc
$$;

-- Access --------------------------------------------------------------------

alter table public.admin_users enable row level security;
alter table public.recipes enable row level security;
alter table public.tags enable row level security;
alter table public.recipe_tags enable row level security;
alter table public.ingredients enable row level security;
alter table public.cooking_blocks enable row level security;

revoke all on public.admin_users, public.recipes, public.tags, public.recipe_tags,
  public.ingredients, public.cooking_blocks from anon, authenticated;
grant select on public.recipes, public.tags, public.recipe_tags,
  public.ingredients, public.cooking_blocks to anon, authenticated;
grant insert, update, delete on public.recipes, public.tags, public.recipe_tags,
  public.ingredients, public.cooking_blocks to authenticated;
grant select on public.admin_users to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.search_recipes(text, text, text[]) to anon, authenticated;

-- Admins are added only from the Supabase dashboard, never from the website.
create policy "Users see their own admin record" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

create policy "Anyone reads published recipes" on public.recipes
  for select to anon, authenticated using (status = 'published');
create policy "Admins manage recipes" on public.recipes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Anyone reads tags" on public.tags
  for select to anon, authenticated using (true);
create policy "Admins manage tags" on public.tags
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Anyone reads tags of published recipes" on public.recipe_tags
  for select to anon, authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and r.status = 'published'));
create policy "Admins manage recipe tags" on public.recipe_tags
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Anyone reads ingredients of published recipes" on public.ingredients
  for select to anon, authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and r.status = 'published'));
create policy "Admins manage ingredients" on public.ingredients
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "Anyone reads blocks of published recipes" on public.cooking_blocks
  for select to anon, authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and r.status = 'published'));
create policy "Admins manage blocks" on public.cooking_blocks
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Images: public to view by URL, admin only to change ------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recipe-images', 'recipe-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Admins manage recipe images" on storage.objects
  for all to authenticated
  using (bucket_id = 'recipe-images' and public.is_admin())
  with check (bucket_id = 'recipe-images' and public.is_admin());

commit;
