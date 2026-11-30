# simplelusitania

Static site (HTML/CSS/JS, no build step) with Supabase as the only backend. See `BUTTONS.md` for what every button does.

## How it works
1. A visitor taps **Get Started** and completes the eligibility form (name, username, email, country, age range, stage, planned amount, optional portfolio). No password is collected.
2. It appears in the admin panel (`/admin.html` → Submissions → "Eligibility (Get Started)").
3. You open it and choose:
   - **Approve & email login**: marks Approved, generates a one-time temporary password (shown once, never stored) and opens an email to the applicant with their username and that password.
   - **Ask for more info**: marks "More info needed" and opens a draft email.
   - **Decline**.
   The emails open in your own mail app, so nothing extra is needed in the backend.

There is no customer login on this website. The temporary password is for whatever platform or portal you give approved clients access to; this site does not check it.

## Setup (Supabase)
1. Supabase → SQL Editor → run `supabase/setup.sql` (new project) **or** `supabase/update.sql` (if you ran the earlier setup before). Both are safe to re-run.
2. `assets/js/supabase-config.js` holds the Project URL and the publishable key (already filled in).
3. **Authentication → Sign In / Providers → turn OFF "Allow new users to sign up"**. Customers do not register here; this stops anyone from creating accounts through the API. The admin login keeps working.
4. Admin: `/admin.html`, `info.lusitania@proton.me`. Change the password after first login.

## Deploy
Upload the folder contents (so `index.html` is at the top level) to Vercel, Netlify, Cloudflare Pages or GitHub Pages. The `_headers` file (security headers) applies on Netlify and Cloudflare Pages only.

## Optional
Cloudflare Web Analytics token: `analytics.cloudflareToken` in `assets/js/config.js`. Empty means no beacon.

## Please review before launch
- Fees, minimums, withdrawal wording and the Ontario governing law are defaults set in `assets/js/config.js`; confirm they match your real offering.
- Have counsel review the legal pages. Securities registration may be required.
- The FAQ assistant is automated with ready-made answers and says so.
