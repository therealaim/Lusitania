-- Additive crypto-interest, onboarding, and email-log support.
-- Requires the existing public.admins table and public.is_admin() function.

create table if not exists public.crypto_interests (
  id uuid primary key default extensions.gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  email text not null check (char_length(email) between 3 and 254),
  country text not null check (country ~ '^[A-Z]{2}$'),
  question_interest text not null check (question_interest in
    ('scams', 'platforms', 'transfers', 'access', 'volatility', 'general')),
  ip_hash text
);
create index if not exists crypto_interests_created_idx on public.crypto_interests (created_at desc);
create index if not exists crypto_interests_email_idx on public.crypto_interests (lower(email), created_at desc);
alter table public.crypto_interests enable row level security;
revoke all on public.crypto_interests from public, anon, authenticated;
grant insert (name, email, country, question_interest) on public.crypto_interests to anon;
grant select, update, delete on public.crypto_interests to authenticated;

drop policy if exists "anonymous crypto interest insert" on public.crypto_interests;
create policy "anonymous crypto interest insert" on public.crypto_interests
  for insert to anon with check (true);
drop policy if exists "admins read crypto interests" on public.crypto_interests;
create policy "admins read crypto interests" on public.crypto_interests
  for select to authenticated using (public.is_admin());
drop policy if exists "admins update crypto interests" on public.crypto_interests;
create policy "admins update crypto interests" on public.crypto_interests
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins delete crypto interests" on public.crypto_interests;
create policy "admins delete crypto interests" on public.crypto_interests
  for delete to authenticated using (public.is_admin());

create or replace function public.guard_crypto_interest()
returns trigger language plpgsql security definer set search_path = public, extensions as $$
declare
  ip text;
  h text;
  recent int;
begin
  new.id := extensions.gen_random_uuid();
  new.created_at := now();
  new.ip_hash := null;
  begin
    ip := trim(split_part(coalesce((current_setting('request.headers', true))::json->>'x-forwarded-for', ''), ',', 1));
  exception when others then
    ip := '';
  end;
  if ip is not null and ip <> '' then
    h := encode(digest(ip || ':lusitania-crypto-interest', 'sha256'), 'hex');
    new.ip_hash := h;
    perform pg_advisory_xact_lock(hashtext(h));
    select count(*) into recent
      from public.crypto_interests
      where ip_hash = h and created_at > now() - interval '10 minutes';
    if recent >= 5 then
      raise exception 'rate_limited' using errcode = 'PT429';
    end if;
  end if;

  perform pg_advisory_xact_lock(hashtext(lower(new.email)));
  if exists (
    select 1 from public.crypto_interests
    where lower(email) = lower(new.email)
      and question_interest = new.question_interest
      and created_at > now() - interval '90 seconds'
  ) then
    raise exception 'duplicate_crypto_interest' using errcode = '23505';
  end if;
  return new;
end $$;

drop trigger if exists guard_crypto_interest on public.crypto_interests;
create trigger guard_crypto_interest
  before insert on public.crypto_interests
  for each row execute function public.guard_crypto_interest();

create table if not exists public.email_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  lead_id uuid references public.submissions(id) on delete set null,
  recipient text not null check (char_length(recipient) between 3 and 254),
  subject text not null check (char_length(subject) between 1 and 300),
  text_body text not null check (char_length(text_body) <= 20000),
  html_body text not null check (char_length(html_body) <= 50000),
  provider text not null check (char_length(provider) between 1 and 80),
  provider_message_id text,
  delivery_status text not null default 'sent' check (delivery_status in ('sent', 'failed'))
);
create index if not exists email_log_created_idx on public.email_log (created_at desc);
create index if not exists email_log_lead_idx on public.email_log (lead_id, created_at desc);
alter table public.email_log enable row level security;
revoke all on public.email_log from public, anon, authenticated;
grant select, insert, update, delete on public.email_log to authenticated;
grant usage, select on sequence public.email_log_id_seq to authenticated;

drop policy if exists "admins read email log" on public.email_log;
create policy "admins read email log" on public.email_log
  for select to authenticated using (public.is_admin());
drop policy if exists "admins insert email log" on public.email_log;
create policy "admins insert email log" on public.email_log
  for insert to authenticated with check (public.is_admin());
drop policy if exists "admins update email log" on public.email_log;
create policy "admins update email log" on public.email_log
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins delete email log" on public.email_log;
create policy "admins delete email log" on public.email_log
  for delete to authenticated using (public.is_admin());

create table if not exists public.onboarding_applications (
  id uuid primary key default extensions.gen_random_uuid(),
  lead_id uuid not null unique references public.submissions(id) on delete cascade,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  profile jsonb not null default '{}'::jsonb check (pg_column_size(profile) < 12000),
  kyc_status text not null default 'not_started' check (kyc_status in ('not_started', 'completed')),
  account_tier smallint not null default 1 check (account_tier between 1 and 3),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint onboarding_tier_requires_completed_kyc check (account_tier <> 3 or kyc_status = 'completed')
);
create index if not exists onboarding_applications_user_idx on public.onboarding_applications (user_id);
alter table public.onboarding_applications enable row level security;
revoke all on public.onboarding_applications from public, anon, authenticated;
grant select, insert, update, delete on public.onboarding_applications to authenticated;

drop policy if exists "admins manage onboarding applications" on public.onboarding_applications;
create policy "admins manage onboarding applications" on public.onboarding_applications
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "applicants read own onboarding application" on public.onboarding_applications;
create policy "applicants read own onboarding application" on public.onboarding_applications
  for select to authenticated using (user_id = auth.uid());

create or replace function public.complete_my_onboarding(p_profile jsonb)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then
    raise exception 'authentication_required' using errcode = '42501';
  end if;
  if jsonb_typeof(p_profile) <> 'object' or pg_column_size(p_profile) >= 12000 then
    raise exception 'invalid_onboarding_profile' using errcode = '22023';
  end if;
  update public.onboarding_applications
     set profile = p_profile, completed_at = now(), updated_at = now()
   where user_id = auth.uid();
  if not found then
    raise exception 'onboarding_application_not_found' using errcode = 'P0002';
  end if;
end $$;
revoke execute on function public.complete_my_onboarding(jsonb) from public, anon;
grant execute on function public.complete_my_onboarding(jsonb) to authenticated;

create or replace function public.guard_onboarding_tier()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.account_tier = 3 and new.kyc_status <> 'completed' then
    raise exception 'tier_3_requires_completed_kyc' using errcode = '23514';
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists guard_onboarding_tier on public.onboarding_applications;
create trigger guard_onboarding_tier
  before insert or update on public.onboarding_applications
  for each row execute function public.guard_onboarding_tier();
