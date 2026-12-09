# Pakistan Job Finder — Cloudflare Worker + D1

This version keeps the existing React/Vite design and moves the Express API to a Cloudflare Worker backed by D1.

## Important before deploy

1. In Cloudflare Dashboard open **Storage & databases → D1 SQL Database → pak-job-finder**.
2. Copy the database **UUID / Database ID** from its overview page.
3. In `wrangler.jsonc`, replace `PASTE_YOUR_EXISTING_D1_DATABASE_ID_HERE` with that exact UUID. Do not create a second database.
4. Confirm `ADMIN_EMAIL` is the Google account you want to use for admin access.

## Deploy from a computer with Node.js

```bash
npm install
npx wrangler login
npm run build
npx wrangler deploy
```

The Worker serves the built `dist` website and the `/api/*` backend. D1 tables are created automatically on first API request; existing D1 database contents are not dropped. Seed jobs are inserted only if the jobs table is empty.

## First admin login

Open `https://pak-job-finder.raoyousuf217.workers.dev/admin`.
- If no password is configured in the D1 database, the page offers first-time password setup. Choose a password of at least 8 characters.
- If you had configured a password in the old Express host, it is not migrated automatically because the old server stored it in local files. Use first-time setup only if the D1 database has no admin password yet.
- Google sign-in is restricted to `ADMIN_EMAIL`.

## Notes

- Do not publish `ADMIN_PASSWORD`, Google access tokens, or any other secret in frontend code.
- The D1 binding name in this project is `DB`.
- The static asset binding name is `ASSETS`.
- This project does not require paid hosting. Cloudflare free-plan usage limits still apply.
