-- =====================================================================
-- LUSITÂNIA — Supabase setup  (run ONCE)
-- Dashboard → SQL Editor → New query → paste everything → Run.
-- Safe to re-run: every statement is idempotent.
--
-- Creates: customer profiles, form submissions, site events, saved plans,
-- admin role, row-level security, spam rate-limiting, admin statistics,
-- and the admin user  info.lusitania@proton.me .
--
-- AFTER RUNNING:  1) log in at /admin.html and change the admin password
--                 2) follow the Auth settings in README.md (Site URL, redirects, email confirmation)
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------- tables
create table if not exists public.profiles (
  id                uuid primary key references auth.users(id) on delete cascade,
  first_name        text check (char_length(first_name) <= 80),
  last_name         text check (char_length(last_name)  <= 80),
  email             text,
  country           text check (country is null or char_length(country) = 2),
  currency          text not null default 'USD' check (char_length(currency) = 3),
  retirement_stage  text check (char_length(retirement_stage) <= 30),
  created_at        timestamptz not null default now()
);

create table if not exists public.admins (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  created_at  timestamptz not null default now()
);

create table if not exists public.submissions (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  form_type    text not null check (form_type in
                 ('contact_request','assistance_request','human_support','branch_inquiry','investment_inquiry','eligibility')),
  country      text check (country is null or char_length(country) = 2),
  name         text check (char_length(name)  <= 200),
  email        text check (char_length(email) <= 254),
  data         jsonb not null default '{}'::jsonb check (pg_column_size(data)    < 12000),
  context      jsonb not null default '{}'::jsonb check (pg_column_size(context) < 4000),
  status       text not null default 'new' check (status in ('new','in_progress','approved','more_info','declined','resolved','spam')),
  admin_notes  text check (char_length(admin_notes) <= 5000),
  user_id      uuid references auth.users(id) on delete set null default auth.uid(),
  ip_hash      text
);
create index if not exists submissions_created_idx on public.submissions (created_at desc);
create index if not exists submissions_type_idx    on public.submissions (form_type, status);
create unique index if not exists submissions_username_uq on public.submissions (lower(data->>'username')) where form_type = 'eligibility';
create index if not exists submissions_iphash_idx  on public.submissions (ip_hash, created_at);

create table if not exists public.site_events (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  event        text not null check (char_length(event) between 1 and 60),
  page         text check (char_length(page) <= 120),
  country      text check (country is null or char_length(country) = 2),
  props        jsonb not null default '{}'::jsonb check (pg_column_size(props)       < 2000),
  attribution  jsonb not null default '{}'::jsonb check (pg_column_size(attribution) < 1500),
  ip_hash      text
);
create index if not exists site_events_created_idx on public.site_events (created_at desc);
create index if not exists site_events_name_idx    on public.site_events (event, created_at);
create index if not exists site_events_iphash_idx  on public.site_events (ip_hash, created_at);

create table if not exists public.saved_plans (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 80),
  currency    text not null check (char_length(currency) = 3),
  inputs      jsonb not null check (pg_column_size(inputs) < 2000),
  result      jsonb not null check (pg_column_size(result) < 2000),
  created_at  timestamptz not null default now()
);
create index if not exists saved_plans_user_idx on public.saved_plans (user_id, created_at desc);

-- ---------------------------------------------------------------- helper functions
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

-- profile row for every new auth user (reads the sign-up metadata)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, first_name, last_name, email, country, retirement_stage)
  values (new.id,
          left(new.raw_user_meta_data->>'first_name', 80),
          left(new.raw_user_meta_data->>'last_name', 80),
          new.email,
          case when char_length(new.raw_user_meta_data->>'country') = 2 then upper(new.raw_user_meta_data->>'country') end,
          left(new.raw_user_meta_data->>'retirement_stage', 30))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- anti-spam: hashes the caller IP (never stores it) and limits inserts per 10 minutes
create or replace function public.guard_insert()
returns trigger language plpgsql security definer set search_path = public, extensions as $$
declare ip text; h text; recent int; lim int;
begin
  begin
    ip := trim(split_part(coalesce((current_setting('request.headers', true))::json->>'x-forwarded-for', ''), ',', 1));
  exception when others then ip := '';
  end;
  if ip is not null and ip <> '' then
    h := encode(digest(ip || ':lusitania', 'sha256'), 'hex');
    new.ip_hash := h;
    lim := case tg_table_name when 'site_events' then 400 else 12 end;
    execute format('select count(*) from public.%I where ip_hash = $1 and created_at > now() - interval ''10 minutes''', tg_table_name)
      into recent using h;
    if recent >= lim then
      raise exception 'rate_limited' using errcode = 'PT429';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists guard_submissions on public.submissions;
create trigger guard_submissions before insert on public.submissions for each row execute function public.guard_insert();
drop trigger if exists guard_events on public.site_events;
create trigger guard_events before insert on public.site_events for each row execute function public.guard_insert();

-- ---------------------------------------------------------------- admin statistics (real data only)
create or replace function public.admin_stats()
returns jsonb language plpgsql security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  select jsonb_build_object(
    'submissions_total', (select count(*) from submissions),
    'submissions_new',   (select count(*) from submissions where status = 'new'),
    'users_total',       (select count(*) from profiles),
    'page_views_30d',    (select count(*) from site_events where event = 'page_view' and created_at > now() - interval '30 days'),
    'by_type',           (select coalesce(jsonb_object_agg(form_type, c), '{}'::jsonb)
                            from (select form_type, count(*) c from submissions group by 1) t),
    'per_day',           (select coalesce(jsonb_agg(jsonb_build_object('day', d, 'n', n) order by d), '[]'::jsonb)
                            from (select created_at::date d, count(*) n from submissions
                                   where created_at > now() - interval '30 days' group by 1) t),
    'events_by_name',    (select coalesce(jsonb_agg(jsonb_build_object('name', event, 'n', n) order by n desc), '[]'::jsonb)
                            from (select event, count(*) n from site_events
                                   where created_at > now() - interval '30 days' group by 1 order by 2 desc limit 25) t),
    'pages',             (select coalesce(jsonb_agg(jsonb_build_object('page', page, 'n', n) order by n desc), '[]'::jsonb)
                            from (select page, count(*) n from site_events
                                   where event = 'page_view' and created_at > now() - interval '30 days' group by 1 order by 2 desc limit 15) t),
    'sources',           (select coalesce(jsonb_agg(jsonb_build_object('source', s, 'n', n) order by n desc), '[]'::jsonb)
                            from (select coalesce(nullif(attribution->>'utm_source',''), nullif(attribution->>'src',''),
                                                  nullif(attribution->>'referrer_host',''), 'direct / unknown') s, count(*) n
                                    from site_events where event = 'page_view' and created_at > now() - interval '30 days'
                                   group by 1 order by 2 desc limit 15) t),
    'countries',         (select coalesce(jsonb_agg(jsonb_build_object('country', c, 'n', n) order by n desc), '[]'::jsonb)
                            from (select coalesce(country, '—') c, count(*) n from submissions group by 1 order by 2 desc limit 15) t)
  ) into r;
  return r;
end $$;

-- ---------------------------------------------------------------- row level security
alter table public.profiles     enable row level security;
alter table public.admins       enable row level security;
alter table public.submissions  enable row level security;
alter table public.site_events  enable row level security;
alter table public.saved_plans  enable row level security;

-- privileges (RLS then narrows them)
revoke all on public.profiles, public.admins, public.submissions, public.site_events, public.saved_plans from anon, authenticated;
grant insert on public.submissions to anon, authenticated;
grant select, update, delete on public.submissions to authenticated;
grant insert on public.site_events to anon, authenticated;
grant select on public.site_events to authenticated;
grant select on public.profiles to authenticated;
grant update (first_name, last_name, country, currency, retirement_stage) on public.profiles to authenticated;
grant select, insert, delete on public.saved_plans to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
revoke execute on function public.admin_stats() from public, anon;
grant  execute on function public.admin_stats() to authenticated;

-- policies
drop policy if exists "anyone can submit" on public.submissions;
create policy "anyone can submit" on public.submissions for insert to anon, authenticated
  with check (status = 'new' and admin_notes is null and (user_id is null or user_id = auth.uid()));
drop policy if exists "admin reads submissions" on public.submissions;
create policy "admin reads submissions" on public.submissions for select to authenticated using (public.is_admin());
drop policy if exists "admin updates submissions" on public.submissions;
create policy "admin updates submissions" on public.submissions for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin deletes submissions" on public.submissions;
create policy "admin deletes submissions" on public.submissions for delete to authenticated using (public.is_admin());

drop policy if exists "anyone can log events" on public.site_events;
create policy "anyone can log events" on public.site_events for insert to anon, authenticated with check (true);
drop policy if exists "admin reads events" on public.site_events;
create policy "admin reads events" on public.site_events for select to authenticated using (public.is_admin());

drop policy if exists "own profile or admin" on public.profiles;
create policy "own profile or admin" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "own plans read" on public.saved_plans;
create policy "own plans read"   on public.saved_plans for select to authenticated using (user_id = auth.uid());
drop policy if exists "own plans insert" on public.saved_plans;
create policy "own plans insert" on public.saved_plans for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "own plans delete" on public.saved_plans;
create policy "own plans delete" on public.saved_plans for delete to authenticated using (user_id = auth.uid());

drop policy if exists "see own admin row" on public.admins;
create policy "see own admin row" on public.admins for select to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------- admin user
-- Creates the admin login (confirmed, ready to use) and grants the admin role by USER ID,
-- so nobody can become admin by merely registering that email address.
do $$
declare
  uid uuid;
  adm_email text := 'info.lusitania@proton.me';
  adm_pass  text := 'Aim8653!@';
begin
  select id into uid from auth.users where lower(email) = lower(adm_email);
  if uid is null then
    uid := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                            raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                            confirmation_token, email_change, email_change_token_new, recovery_token)
    values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', adm_email,
            extensions.crypt(adm_pass, extensions.gen_salt('bf')), now(),
            '{"provider":"email","providers":["email"]}'::jsonb,
            '{"first_name":"Lusitânia","last_name":"Admin"}'::jsonb, now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), uid, uid::text,
            jsonb_build_object('sub', uid::text, 'email', adm_email, 'email_verified', true),
            'email', now(), now(), now());
  end if;
  insert into public.admins (user_id, email) values (uid, adm_email) on conflict (user_id) do nothing;
end $$;

-- done. Verify:  select * from public.admins;
