-- Sets or changes the PIN. Run in the Supabase SQL Editor.
-- First, once: Authentication > Users > Add user, email admin@cookbook.local,
-- any password, with "Auto Confirm User" ticked.
-- Then replace YOUR_PIN below with 5 digits (in the SQL Editor, not in this file).
with chosen as (select 'YOUR_PIN'::text as pin),
account as (
  update auth.users as u
  set encrypted_password = extensions.crypt('cookbook-' || chosen.pin, extensions.gen_salt('bf')), updated_at = now()
  from chosen
  where u.email = 'admin@cookbook.local' and chosen.pin ~ '^[0-9]{5}$'
  returning u.id
)
insert into public.admin_users (user_id)
select id from account
on conflict (user_id) do update set user_id = excluded.user_id
returning 'PIN saved' as result;
-- No rows means the PIN is not 5 digits or the user does not exist yet.
