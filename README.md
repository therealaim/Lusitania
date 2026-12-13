# simplelusitania

Static HTML, CSS, and JavaScript site with Supabase Auth and Postgres. No frontend build step is required. See `BUTTONS.md` for the site controls.

## Application and onboarding
1. A visitor completes **Get Started**. Approved applicants receive a secure link to set their password.
2. The application appears in `/admin.html` under Submissions.
3. Admins can approve, decline, or start onboarding. Each action opens an editable email preview; no email is sent automatically.
4. The onboarding link is generated server-side by Supabase Auth. Its recovery token is expiring and single-use; the user sets a password through Supabase Auth and completes their profile in `/onboarding/index.html`.
5. Account Tier 3 is blocked by the database unless the KYC status is `completed`. No KYC provider or automated KYC behavior is configured by this site.

## Supabase setup
1. For a new project, run `supabase/setup.sql`. For an existing project, run `supabase/update.sql` only if you have not already applied the eligibility update.
2. Run `supabase/migrations/20261213000000_crypto_onboarding_email.sql`.
3. Create an admin user in Supabase Authentication, then insert that Auth user's UUID and email into `public.admins`. Do not put an admin password in SQL or frontend files.
4. Set the project URL and publishable anon key in `assets/js/supabase-config.js`. Never put the service-role key in the site.
5. In Supabase Auth, configure the site URL and redirect allowlist to include `/onboarding/index.html`. Set the recovery/email-link expiry to a short period (for example, 10 minutes); Supabase Auth consumes each recovery token once.
6. Link the Supabase CLI to the same project as `assets/js/supabase-config.js`, set the public site URL, and deploy the function:
   ```sh
   supabase link --project-ref gpyehpghvervstjmwbgv
   supabase secrets set SITE_URL=https://lusitania-omega.vercel.app
   supabase functions deploy admin-onboarding-link
   ```
   Supabase supplies the Auth and service-role environment values to the function. Never add the service-role key to frontend files or Vercel.
7. Keep public sign-up disabled if that is your policy. Admins must be authenticated and present in `public.admins`; the Edge Function checks this before generating a link.

`crypto_interests` accepts anonymous inserts only. Its database trigger limits repeated requests and rate; only admins can read, update, or delete those interests. The Admin dashboard has a separate **Crypto interests** tab. Loan-interest forms are stored as contact requests with `data.inquiry_type = "loan"` and can be filtered as **Loan inquiries** in **Submissions**; no existing table is altered.

The loans page is for general interest only. Lusitânia is not a bank or lender and does not currently offer, arrange, or approve loans. The form does not ask for identity numbers, bank details, income documents, or credit information.

## Email behavior
Resend is not used. **Copy formatted HTML**, **Copy text fallback**, and **Open in my email app** are draft/fallback actions only; they do not prove delivery and do not write an email-log record. There is no automatic sending mechanism.

## Deploy and size
Deploy the static site root with `index.html` at the top level. Supabase SQL and Edge Function files are deployed separately. `_headers` applies on Netlify and Cloudflare Pages only. The deployment ignore rules omit archived duplicate artwork and original source photos; optimized WebP files are used by the site.

The crypto education image path is `assets/img/crypto-education.webp`. Artwork is intentionally not included.

## Review before launch
- The current portfolio minimums, fees, and other financial claims in `assets/js/config.js` are existing site content and have not been changed as part of this update.
- Have counsel review legal disclosures and confirm product terms before launch.
- The FAQ assistant uses predefined answers.
