-- A recipe can be saved with no title, and an ingredient with no name.
begin;

alter table public.recipes drop constraint recipes_title_check;
alter table public.ingredients drop constraint ingredients_name_check;

commit;
