# Onboarding database setup

Run `20261213000000_crypto_onboarding_email.sql` after the existing Supabase setup. It adds `crypto_interests`, `email_log`, and `onboarding_applications`; it does not alter existing submissions or customer records.

The `admin-onboarding-link` Edge Function checks the authenticated user against `public.admins`, creates or reuses only the onboarding account linked to the selected approved lead, and asks Supabase Auth for a recovery link. Configure the Auth link expiry and deploy the function as described in the root README.

The database rejects Tier 3 unless `kyc_status` is `completed`. No KYC provider is integrated; only record a completed status after an actual completed KYC result.

The current email-app and clipboard actions do not send mail, so they do not create `email_log` delivery records.
