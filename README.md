# Cookbook, by Gabi

A personal recipe website: React, Vite, TypeScript and Tailwind on GitHub Pages, with Supabase for data, photos and sign-in.

## Set up Supabase (once)

1. Create a Supabase project and turn **off** public sign-ups (Authentication > Sign In / Providers).
2. In the SQL Editor, run each file in `supabase/migrations/` once, in name order.
3. Under Authentication > Users, add `admin@cookbook.local` with any password and "Auto Confirm User" ticked.
4. Run `supabase/set_pin.sql` in the SQL Editor, with `YOUR_PIN` replaced by 5 digits. Run it again to change the PIN.

## Run it on your computer

Copy `.env.example` to `.env` and fill in the two values, then:

```sh
npm install
npm run dev        # http://localhost:5173/cookbook/
npm run build      # type check and production build into dist/
```

## Environment variables

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | The project URL |
| `VITE_SUPABASE_ANON_KEY` | The publishable (anon) key |

Both end up in the website and are safe to be public; the database rules protect the data. Never use the secret or service role key.

## Deploy

1. In the GitHub repository, under Settings > Pages, set the source to **GitHub Actions**.
2. Under Settings > Secrets and variables > Actions > **Variables**, add the two variables above.
3. Push to `main`. The site is rebuilt and published every time.

To redeploy without a change, open Actions > Deploy > Run workflow.

The address is `/cookbook/` (the repository name). If the repository is renamed or gets a custom domain, change `base` in `vite.config.ts`.

Adding, editing and deleting recipes happens on the website itself (the **+** button) and needs no redeploy.
