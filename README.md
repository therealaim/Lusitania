# LUSITÂNIA — Global Retirement & Investment

Static website (HTML/CSS/JS, no build step) with Supabase as the backend.

## 1. Connect Supabase (the only edit required)
1. Create a project at supabase.com.
2. SQL Editor → paste all of `supabase/setup.sql` → Run. (Safe to re-run.)
3. Project Settings → API: copy the **Project URL** and the **anon public key** into `assets/js/supabase-config.js`.
4. Authentication → URL Configuration: set Site URL to `https://YOUR-DOMAIN` and add `https://YOUR-DOMAIN/account.html` as a redirect URL.
5. Recommended: keep "Confirm email" on, and configure custom SMTP (Authentication → SMTP) so confirmation and reset emails come from your domain.
6. If you use a custom Supabase domain, add it to `connect-src` in `_headers`.

## 2. Admin
Open `/admin.html`. Sign in with the admin account created by the SQL (email `info.lusitania@proton.me`). **Change the password immediately** under "Change password" — it was shared in plain text. Admin rights are tied to the user id in `public.admins`, so nobody gains access by registering that email elsewhere. To change the admin email/password in the SQL, edit the DO block before running.

Admin features: overview KPIs (real stored data only), submissions with status/notes/delete/CSV export, users, analytics events.

## 3. Deploy
Upload the folder as is: Netlify (drag and drop), Cloudflare Pages, Vercel or GitHub Pages. `_headers` (security headers and CSP) applies on Netlify and Cloudflare Pages; on other hosts add equivalent headers.

## 4. Optional analytics
Cloudflare Web Analytics: put your token in `assets/js/config.js` (`analytics.cloudflareToken`). Empty = no beacon. Cloudflare's script does not support custom events; the site's own anonymous events go to Supabase `site_events` (respects Do Not Track / Global Privacy Control).

## 5. Please review before launch
- Business terms in `assets/js/config.js` (fees, minimums, withdrawal/liquidity wording, governing law Ontario) are sensible defaults; confirm they match your real offering.
- Legal pages need review by qualified counsel. Offering investments may require securities registration in Ontario and in each country you serve.
- Hero and portfolio art are SVG scenes; drop photos in via the `--img-*` variables at the top of `assets/css/styles.css`.

## 6. Testing notes
180 automated browser checks passed in Chrome against mocked Supabase and exchange-rate responses. The SQL was not run against a live Postgres here; run it and sign in at `/admin.html` to confirm. Not tested in Safari/Firefox or on real devices.
