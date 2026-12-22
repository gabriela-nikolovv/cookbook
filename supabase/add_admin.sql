-- Run once in the Supabase SQL Editor, after the migration.
-- Replace the address with the one you created under Authentication > Users.
insert into public.admin_users (user_id)
select id from auth.users where email = lower('YOUR_EMAIL')
returning user_id;
-- One row back means it worked. No rows means the email did not match.
