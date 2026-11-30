-- LUSITÂNIA — update for the "Get Started" eligibility flow.
-- Run this ONCE in Supabase > SQL Editor if you already ran the earlier setup.sql.
-- (A brand-new project can simply run setup.sql, which already includes this.) Safe to re-run.

alter table public.submissions drop constraint if exists submissions_form_type_check;
alter table public.submissions add constraint submissions_form_type_check check (form_type in
  ('contact_request','assistance_request','human_support','branch_inquiry','investment_inquiry','eligibility'));

alter table public.submissions drop constraint if exists submissions_status_check;
alter table public.submissions add constraint submissions_status_check check (status in
  ('new','in_progress','approved','more_info','declined','resolved','spam'));

-- one application per username (case-insensitive)
create unique index if not exists submissions_username_uq
  on public.submissions (lower(data->>'username')) where form_type = 'eligibility';
