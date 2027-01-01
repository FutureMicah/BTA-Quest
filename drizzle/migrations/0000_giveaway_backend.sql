create extension if not exists pgcrypto with schema extensions;

-- ========== Types ==========
create type public.app_role as enum ('admin');
create type public.campaign_status as enum ('draft', 'open', 'closed', 'drawn', 'archived');
create type public.task_kind as enum ('follow', 'repost', 'comment', 'referral', 'purchase', 'other');
create type public.task_proof as enum ('auto', 'review', 'link');
create type public.entry_status as enum ('pending', 'approved', 'rejected', 'withdrawn');
create type public.eligibility_result as enum ('unchecked', 'eligible', 'ineligible');
create type public.review_status as enum ('pending', 'approved', 'rejected');
create type public.consent_status as enum ('pending', 'granted', 'declined');

-- ========== Shared trigger ==========
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- ========== Roles ==========
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Users read their own roles, admins read all"
on public.user_roles for select to authenticated
using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

-- Invited admin emails. No Data API access at all: reached only through the functions below.
create table public.admin_invites (
  email text primary key,
  invited_by uuid,
  created_at timestamptz not null default now(),
  claimed_by uuid,
  claimed_at timestamptz,
  constraint admin_invites_email_lowercase check (email = lower(email))
);
grant all on public.admin_invites to service_role;
alter table public.admin_invites enable row level security;

-- ========== Profiles ==========
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  telegram_username text,
  date_of_birth date,
  country_code text,
  eligibility_status public.eligibility_result not null default 'unchecked',
  marketing_consent boolean not null default false,
  winners_board_consent boolean not null default false,
  referral_code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_display_name_length check (display_name is null or char_length(display_name) between 2 and 40),
  constraint profiles_telegram_length check (telegram_username is null or char_length(telegram_username) between 2 and 40),
  constraint profiles_country_code_format check (country_code is null or country_code ~ '^[A-Z]{2}$')
);
grant select on public.profiles to authenticated;
grant update (display_name, telegram_username, date_of_birth, country_code, marketing_consent, winners_board_consent)
  on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create policy "Users read their own profile, admins read all"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create policy "Users update their own profile"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  _name text := left(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 40);
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, lower(new.email), case when char_length(_name) >= 2 then _name else null end)
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles set email = lower(new.email) where id = new.id;
  return new;
end;
$$;
revoke execute on function public.handle_user_email_change() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create trigger on_auth_user_email_changed after update of email on auth.users
for each row execute function public.handle_user_email_change();

-- ========== Campaigns ==========
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status public.campaign_status not null default 'draft',
  entry_opens_at timestamptz,
  entry_closes_at timestamptz,
  draw_at timestamptz,
  timezone text,
  prize_description text,
  prize_amount numeric(12, 2),
  prize_currency text,
  winner_count integer,
  referrals_required integer,
  minimum_age integer,
  eligible_countries text[],
  allow_repeat_winners boolean not null default false,
  rules_version text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint campaigns_dates_order check (entry_opens_at is null or entry_closes_at is null or entry_closes_at > entry_opens_at),
  constraint campaigns_winner_count_positive check (winner_count is null or winner_count > 0),
  constraint campaigns_referrals_non_negative check (referrals_required is null or referrals_required >= 0),
  constraint campaigns_minimum_age_range check (minimum_age is null or minimum_age between 0 and 120),
  constraint campaigns_prize_amount_positive check (prize_amount is null or prize_amount > 0)
);
grant select on public.campaigns to anon;
grant select, insert, update, delete on public.campaigns to authenticated;
grant all on public.campaigns to service_role;
alter table public.campaigns enable row level security;

create policy "Visitors read published campaigns"
on public.campaigns for select to anon
using (status <> 'draft');

create policy "Signed-in users read published campaigns, admins read all"
on public.campaigns for select to authenticated
using (status <> 'draft' or (select public.has_role((select auth.uid()), 'admin')));

create policy "Admins create campaigns"
on public.campaigns for insert to authenticated
with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins update campaigns"
on public.campaigns for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins delete campaigns"
on public.campaigns for delete to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create trigger campaigns_set_updated_at before update on public.campaigns
for each row execute function public.set_updated_at();

create table public.campaign_tasks (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  task_kind public.task_kind not null,
  proof public.task_proof not null default 'review',
  title text not null,
  instructions text not null default '',
  url text,
  required boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index campaign_tasks_campaign_order_idx on public.campaign_tasks (campaign_id, display_order);
grant select on public.campaign_tasks to anon;
grant select, insert, update, delete on public.campaign_tasks to authenticated;
grant all on public.campaign_tasks to service_role;
alter table public.campaign_tasks enable row level security;

create policy "Visitors read tasks of published campaigns"
on public.campaign_tasks for select to anon
using (campaign_id in (select id from public.campaigns where status <> 'draft'));

create policy "Signed-in users read tasks of published campaigns, admins read all"
on public.campaign_tasks for select to authenticated
using (
  campaign_id in (select id from public.campaigns where status <> 'draft')
  or (select public.has_role((select auth.uid()), 'admin'))
);

create policy "Admins create tasks"
on public.campaign_tasks for insert to authenticated
with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins update tasks"
on public.campaign_tasks for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins delete tasks"
on public.campaign_tasks for delete to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create trigger campaign_tasks_set_updated_at before update on public.campaign_tasks
for each row execute function public.set_updated_at();

-- ========== Entries ==========
create table public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  status public.entry_status not null default 'pending',
  eligibility_result public.eligibility_result not null default 'unchecked',
  eligibility_reasons text[] not null default '{}',
  eligibility_checked_at timestamptz,
  rules_version_accepted text not null,
  rules_accepted_at timestamptz not null default now(),
  entered_at timestamptz not null default now(),
  reviewed_by uuid,
  reviewed_at timestamptz,
  review_note text,
  updated_at timestamptz not null default now(),
  unique (campaign_id, user_id)
);
create index entries_user_id_idx on public.entries (user_id, entered_at desc);
create index entries_campaign_status_idx on public.entries (campaign_id, status);
grant select on public.entries to authenticated;
grant all on public.entries to service_role;
alter table public.entries enable row level security;

create policy "Users read their own entries, admins read all"
on public.entries for select to authenticated
using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create trigger entries_set_updated_at before update on public.entries
for each row execute function public.set_updated_at();

-- ========== Referrals ==========
create table public.referrals (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  referrer_id uuid not null references public.profiles(id) on delete cascade,
  referred_user_id uuid not null references public.profiles(id) on delete cascade,
  status public.review_status not null default 'pending',
  verified_by uuid,
  verified_at timestamptz,
  note text,
  created_at timestamptz not null default now(),
  unique (campaign_id, referred_user_id),
  constraint referrals_no_self_referral check (referrer_id <> referred_user_id)
);
create index referrals_referrer_idx on public.referrals (referrer_id, campaign_id);
create index referrals_referred_idx on public.referrals (referred_user_id);
grant select on public.referrals to authenticated;
grant all on public.referrals to service_role;
alter table public.referrals enable row level security;

create policy "Users read referrals they are part of, admins read all"
on public.referrals for select to authenticated
using (
  referrer_id = (select auth.uid())
  or referred_user_id = (select auth.uid())
  or (select public.has_role((select auth.uid()), 'admin'))
);

-- ========== Task submissions ==========
create table public.task_submissions (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.entries(id) on delete cascade,
  task_id uuid not null references public.campaign_tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  proof_url text,
  proof_text text,
  review_status public.review_status not null default 'pending',
  reviewer_id uuid,
  reviewed_at timestamptz,
  review_note text,
  submitted_at timestamptz not null default now(),
  unique (entry_id, task_id),
  constraint task_submissions_has_proof check (proof_url is not null or proof_text is not null),
  constraint task_submissions_proof_url_length check (proof_url is null or char_length(proof_url) <= 2000),
  constraint task_submissions_proof_text_length check (proof_text is null or char_length(proof_text) <= 2000)
);
create index task_submissions_task_idx on public.task_submissions (task_id);
create index task_submissions_user_idx on public.task_submissions (user_id);
create index task_submissions_review_idx on public.task_submissions (review_status, submitted_at);
grant select on public.task_submissions to authenticated;
grant all on public.task_submissions to service_role;
alter table public.task_submissions enable row level security;

create policy "Users read their own submissions, admins read all"
on public.task_submissions for select to authenticated
using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

-- ========== Draws and winners ==========
create table public.draws (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  drawn_by uuid not null,
  drawn_at timestamptz not null default now(),
  method text not null,
  seed text not null,
  eligible_entry_ids uuid[] not null,
  eligible_count integer not null,
  eligible_hash text not null,
  requested_count integer not null,
  selected_count integer not null,
  allow_repeat_winners boolean not null
);
create index draws_campaign_idx on public.draws (campaign_id, drawn_at desc);
grant select on public.draws to authenticated;
grant all on public.draws to service_role;
alter table public.draws enable row level security;

create policy "Admins read draws"
on public.draws for select to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create table public.winners (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  entry_id uuid not null references public.entries(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  draw_id uuid not null references public.draws(id) on delete cascade,
  draw_position integer not null,
  prize_description text,
  won_at timestamptz not null default now(),
  consent_status public.consent_status not null default 'pending',
  consent_decided_at timestamptz,
  public_display_name text,
  consent_token_hash text unique,
  consent_token_expires_at timestamptz,
  unique (campaign_id, user_id),
  unique (campaign_id, entry_id),
  unique (campaign_id, draw_position),
  constraint winners_public_name_with_consent check (
    (consent_status = 'granted' and public_display_name is not null and char_length(public_display_name) between 2 and 40)
    or (consent_status <> 'granted' and public_display_name is null)
  )
);
create index winners_user_idx on public.winners (user_id);
create index winners_entry_idx on public.winners (entry_id);
create index winners_draw_idx on public.winners (draw_id);
create index winners_public_idx on public.winners (won_at desc) where consent_status = 'granted';
-- The consent token hash is never readable through the Data API.
grant select (id, campaign_id, entry_id, user_id, draw_id, draw_position, prize_description, won_at,
              consent_status, consent_decided_at, public_display_name, consent_token_expires_at)
  on public.winners to authenticated;
grant all on public.winners to service_role;
alter table public.winners enable row level security;

create policy "Winners read their own win, admins read all"
on public.winners for select to authenticated
using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

-- ========== Audit log ==========
create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid,
  action text not null,
  entity_table text,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index admin_audit_log_created_idx on public.admin_audit_log (created_at desc);
create index admin_audit_log_entity_idx on public.admin_audit_log (entity_table, entity_id);
grant select on public.admin_audit_log to authenticated;
grant select, insert on public.admin_audit_log to service_role;
alter table public.admin_audit_log enable row level security;

create policy "Admins read the audit log"
on public.admin_audit_log for select to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

-- has_role is for signed-in callers only; every policy that uses it is TO authenticated.
do $$
begin
  if exists (select 1 from pg_policies where roles && array['public', 'anon']::name[] and concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\(') then
    raise exception 'a policy that calls has_role still applies to anon: add to authenticated before this revoke';
  end if;
end $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- ========== Internal helpers (not callable through the Data API) ==========
create function public.log_admin_action(_action text, _entity_table text, _entity_id uuid, _details jsonb)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.admin_audit_log (admin_id, action, entity_table, entity_id, details)
  values (auth.uid(), _action, _entity_table, _entity_id, coalesce(_details, '{}'::jsonb));
$$;
revoke execute on function public.log_admin_action(text, text, uuid, jsonb) from public, anon, authenticated;

create function public.require_admin()
returns uuid
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  _uid uuid := auth.uid();
begin
  if _uid is null or not public.has_role(_uid, 'admin') then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  return _uid;
end;
$$;
revoke execute on function public.require_admin() from public, anon, authenticated;

create function public.require_user()
returns uuid
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  _uid uuid := auth.uid();
begin
  if _uid is null then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  return _uid;
end;
$$;
revoke execute on function public.require_user() from public, anon, authenticated;

create function public.is_email_confirmed(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from auth.users where id = _user_id and email_confirmed_at is not null)
$$;
revoke execute on function public.is_email_confirmed(uuid) from public, anon, authenticated;

create function public.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    perform public.log_admin_action('delete', tg_table_name, old.id, jsonb_build_object('old', to_jsonb(old)));
    return old;
  elsif tg_op = 'UPDATE' then
    perform public.log_admin_action('update', tg_table_name, new.id, jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new)));
    return new;
  else
    perform public.log_admin_action('insert', tg_table_name, new.id, jsonb_build_object('new', to_jsonb(new)));
    return new;
  end if;
end;
$$;
revoke execute on function public.audit_row_change() from public, anon, authenticated;

create trigger campaigns_audit after insert or update or delete on public.campaigns
for each row execute function public.audit_row_change();
create trigger campaign_tasks_audit after insert or update or delete on public.campaign_tasks
for each row execute function public.audit_row_change();

-- Works out one entry's eligibility from the campaign's own rules and stores the result.
create function public.compute_entry_eligibility(_entry_id uuid)
returns public.eligibility_result
language plpgsql
security definer
set search_path = public
as $$
declare
  _entry public.entries%rowtype;
  _campaign public.campaigns%rowtype;
  _profile public.profiles%rowtype;
  _reasons text[] := '{}';
  _result public.eligibility_result;
begin
  select * into _entry from public.entries where id = _entry_id for update;
  if not found then
    raise exception 'Entry not found';
  end if;
  select * into _campaign from public.campaigns where id = _entry.campaign_id;
  select * into _profile from public.profiles where id = _entry.user_id;

  if _campaign.minimum_age is null or _campaign.eligible_countries is null or cardinality(_campaign.eligible_countries) = 0 then
    raise exception 'The campaign''s minimum age and eligible countries are not set yet';
  end if;

  if not public.is_email_confirmed(_entry.user_id) then
    _reasons := _reasons || 'Email address is not verified';
  end if;
  if _profile.date_of_birth is null then
    _reasons := _reasons || 'Date of birth is missing';
  elsif extract(year from age(current_date, _profile.date_of_birth))::int < _campaign.minimum_age then
    _reasons := _reasons || 'Below the minimum age';
  end if;
  if _profile.country_code is null then
    _reasons := _reasons || 'Country is missing';
  elsif not (_profile.country_code = any (_campaign.eligible_countries)) then
    _reasons := _reasons || 'Country is not eligible';
  end if;

  _result := case when cardinality(_reasons) = 0 then 'eligible' else 'ineligible' end;

  update public.entries
  set eligibility_result = _result, eligibility_reasons = _reasons, eligibility_checked_at = now()
  where id = _entry_id;
  update public.profiles set eligibility_status = _result where id = _entry.user_id;

  return _result;
end;
$$;
revoke execute on function public.compute_entry_eligibility(uuid) from public, anon, authenticated;

create function public.apply_winner_consent(_winner_id uuid, _approve boolean, _display_name text, _source text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _name text := trim(coalesce(_display_name, ''));
begin
  if _approve then
    if char_length(_name) < 2 or char_length(_name) > 40 then
      raise exception 'Choose a public name between 2 and 40 characters';
    end if;
    if _name ~* '[^@[:space:]]+@[^@[:space:]]+\.[a-z]{2,}' then
      raise exception 'The public name cannot be an email address';
    end if;
    update public.winners
    set consent_status = 'granted', public_display_name = _name, consent_decided_at = now(),
        consent_token_hash = null, consent_token_expires_at = null
    where id = _winner_id;
  else
    update public.winners
    set consent_status = 'declined', public_display_name = null, consent_decided_at = now(),
        consent_token_hash = null, consent_token_expires_at = null
    where id = _winner_id;
  end if;
  perform public.log_admin_action('winner_consent_' || case when _approve then 'granted' else 'declined' end,
    'winners', _winner_id, jsonb_build_object('source', _source));
end;
$$;
revoke execute on function public.apply_winner_consent(uuid, boolean, text, text) from public, anon, authenticated;

-- ========== Admin bootstrap ==========
create function public.claim_admin_invite()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_user();
  _email text;
  _confirmed timestamptz;
begin
  select lower(email), email_confirmed_at into _email, _confirmed from auth.users where id = _uid;
  if _email is null or _confirmed is null then
    raise exception 'Verify your email address first';
  end if;

  update public.admin_invites set claimed_by = _uid, claimed_at = now()
  where email = _email and claimed_at is null;
  if not found then
    raise exception 'This account has no admin invitation' using errcode = '42501';
  end if;

  insert into public.user_roles (user_id, role) values (_uid, 'admin') on conflict (user_id, role) do nothing;
  perform public.log_admin_action('admin_invite_claimed', 'user_roles', _uid, '{}'::jsonb);
  return true;
end;
$$;
revoke execute on function public.claim_admin_invite() from public, anon;
grant execute on function public.claim_admin_invite() to authenticated;

create function public.invite_admin(_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_admin();
  _clean text := lower(trim(coalesce(_email, '')));
begin
  if _clean !~ '^[^@[:space:]]+@[^@[:space:]]+\.[a-z]{2,}$' or char_length(_clean) > 255 then
    raise exception 'Enter a valid email address';
  end if;
  insert into public.admin_invites (email, invited_by) values (_clean, _uid)
  on conflict (email) do update set invited_by = excluded.invited_by, created_at = now(), claimed_by = null, claimed_at = null;
  perform public.log_admin_action('admin_invited', 'admin_invites', null, jsonb_build_object('email', _clean));
end;
$$;
revoke execute on function public.invite_admin(text) from public, anon;
grant execute on function public.invite_admin(text) to authenticated;

create function public.revoke_admin(_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_admin();
begin
  if _user_id = _uid then
    raise exception 'You cannot remove your own admin access';
  end if;
  delete from public.user_roles where user_id = _user_id and role = 'admin';
  perform public.log_admin_action('admin_revoked', 'user_roles', _user_id, '{}'::jsonb);
end;
$$;
revoke execute on function public.revoke_admin(uuid) from public, anon;
grant execute on function public.revoke_admin(uuid) to authenticated;

-- ========== Entrant actions ==========
create function public.enter_campaign(_campaign_id uuid, _rules_version text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_user();
  _campaign public.campaigns%rowtype;
  _entry_id uuid;
begin
  select * into _campaign from public.campaigns where id = _campaign_id;
  if not found or _campaign.status = 'draft' then
    raise exception 'Campaign not found';
  end if;
  if _campaign.status <> 'open' then
    raise exception 'Entry is not open';
  end if;
  if _campaign.entry_opens_at is null or _campaign.entry_closes_at is null or _campaign.draw_at is null
     or _campaign.prize_amount is null or _campaign.prize_currency is null or _campaign.winner_count is null
     or _campaign.minimum_age is null or _campaign.eligible_countries is null
     or cardinality(_campaign.eligible_countries) = 0 or _campaign.rules_version is null then
    raise exception 'Entry is not open: the organizer has not finished setting this campaign';
  end if;
  if now() < _campaign.entry_opens_at or now() >= _campaign.entry_closes_at then
    raise exception 'Entry is not open';
  end if;
  if _rules_version is distinct from _campaign.rules_version then
    raise exception 'Accept the current rules before entering';
  end if;
  if not public.is_email_confirmed(_uid) then
    raise exception 'Verify your email address before entering';
  end if;

  begin
    insert into public.entries (user_id, campaign_id, rules_version_accepted)
    values (_uid, _campaign_id, _rules_version)
    returning id into _entry_id;
  exception when unique_violation then
    raise exception 'You have already entered this campaign';
  end;

  perform public.compute_entry_eligibility(_entry_id);
  return _entry_id;
end;
$$;
revoke execute on function public.enter_campaign(uuid, text) from public, anon;
grant execute on function public.enter_campaign(uuid, text) to authenticated;

create function public.submit_task_proof(_entry_id uuid, _task_id uuid, _proof_url text, _proof_text text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_user();
  _entry public.entries%rowtype;
  _task public.campaign_tasks%rowtype;
  _campaign_status public.campaign_status;
  _url text := nullif(trim(coalesce(_proof_url, '')), '');
  _text text := nullif(trim(coalesce(_proof_text, '')), '');
  _existing public.task_submissions%rowtype;
  _id uuid;
begin
  select * into _entry from public.entries where id = _entry_id and user_id = _uid;
  if not found then
    raise exception 'Entry not found';
  end if;
  if _entry.status <> 'pending' then
    raise exception 'This entry can no longer be changed';
  end if;
  select * into _task from public.campaign_tasks where id = _task_id and campaign_id = _entry.campaign_id;
  if not found then
    raise exception 'Task not found';
  end if;
  if _task.proof = 'auto' then
    raise exception 'This task is confirmed automatically and takes no proof';
  end if;
  select status into _campaign_status from public.campaigns where id = _entry.campaign_id;
  if _campaign_status <> 'open' then
    raise exception 'Entry is not open';
  end if;
  if _url is null and _text is null then
    raise exception 'Add a proof link or a note';
  end if;
  if char_length(coalesce(_url, '')) > 2000 or char_length(coalesce(_text, '')) > 2000 then
    raise exception 'Proof is too long';
  end if;

  select * into _existing from public.task_submissions where entry_id = _entry_id and task_id = _task_id for update;
  if found then
    if _existing.review_status = 'approved' then
      raise exception 'This task is already approved';
    end if;
    update public.task_submissions
    set proof_url = _url, proof_text = _text, review_status = 'pending', reviewer_id = null,
        reviewed_at = null, review_note = null, submitted_at = now()
    where id = _existing.id;
    return _existing.id;
  end if;

  insert into public.task_submissions (entry_id, task_id, user_id, proof_url, proof_text)
  values (_entry_id, _task_id, _uid, _url, _text)
  returning id into _id;
  return _id;
end;
$$;
revoke execute on function public.submit_task_proof(uuid, uuid, text, text) from public, anon;
grant execute on function public.submit_task_proof(uuid, uuid, text, text) to authenticated;

create function public.claim_referral(_campaign_id uuid, _code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_user();
  _referrer uuid;
  _status public.campaign_status;
  _id uuid;
begin
  select status into _status from public.campaigns where id = _campaign_id;
  if not found or _status <> 'open' then
    raise exception 'Referrals are not open for this campaign';
  end if;
  select id into _referrer from public.profiles where referral_code = upper(trim(coalesce(_code, '')));
  if not found then
    raise exception 'Referral code not found';
  end if;
  if _referrer = _uid then
    raise exception 'You cannot use your own referral code';
  end if;

  begin
    insert into public.referrals (campaign_id, referrer_id, referred_user_id)
    values (_campaign_id, _referrer, _uid)
    returning id into _id;
  exception when unique_violation then
    raise exception 'You have already used a referral code for this campaign';
  end;
  return _id;
end;
$$;
revoke execute on function public.claim_referral(uuid, text) from public, anon;
grant execute on function public.claim_referral(uuid, text) to authenticated;

-- ========== Admin review actions ==========
create function public.check_entry_eligibility(_entry_id uuid)
returns public.eligibility_result
language plpgsql
security definer
set search_path = public
as $$
declare
  _result public.eligibility_result;
begin
  perform public.require_admin();
  _result := public.compute_entry_eligibility(_entry_id);
  perform public.log_admin_action('eligibility_checked', 'entries', _entry_id, jsonb_build_object('result', _result));
  return _result;
end;
$$;
revoke execute on function public.check_entry_eligibility(uuid) from public, anon;
grant execute on function public.check_entry_eligibility(uuid) to authenticated;

create function public.verify_referral(_referral_id uuid, _approve boolean, _note text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_admin();
  _referral public.referrals%rowtype;
begin
  select * into _referral from public.referrals where id = _referral_id for update;
  if not found then
    raise exception 'Referral not found';
  end if;
  if _approve and not public.is_email_confirmed(_referral.referred_user_id) then
    raise exception 'The referred person has not verified their email address';
  end if;
  update public.referrals
  set status = case when _approve then 'verified'::text else 'rejected'::text end::public.review_status,
      verified_by = _uid, verified_at = now(), note = _note
  where id = _referral_id;
  perform public.log_admin_action('referral_' || case when _approve then 'verified' else 'rejected' end,
    'referrals', _referral_id, jsonb_build_object('note', _note));
end;
$$;
revoke execute on function public.verify_referral(uuid, boolean, text) from public, anon;
grant execute on function public.verify_referral(uuid, boolean, text) to authenticated;

create function public.review_task_submission(_submission_id uuid, _approve boolean, _note text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_admin();
begin
  update public.task_submissions
  set review_status = case when _approve then 'approved' else 'rejected' end::public.review_status,
      reviewer_id = _uid, reviewed_at = now(), review_note = _note
  where id = _submission_id;
  if not found then
    raise exception 'Submission not found';
  end if;
  perform public.log_admin_action('proof_' || case when _approve then 'approved' else 'rejected' end,
    'task_submissions', _submission_id, jsonb_build_object('note', _note));
end;
$$;
revoke execute on function public.review_task_submission(uuid, boolean, text) from public, anon;
grant execute on function public.review_task_submission(uuid, boolean, text) to authenticated;

create function public.review_entry(_entry_id uuid, _approve boolean, _note text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_admin();
  _entry public.entries%rowtype;
  _campaign public.campaigns%rowtype;
  _open_tasks integer;
  _verified integer;
begin
  select * into _entry from public.entries where id = _entry_id for update;
  if not found then
    raise exception 'Entry not found';
  end if;
  if exists (select 1 from public.winners where entry_id = _entry_id) then
    raise exception 'This entry has already won and cannot be changed';
  end if;
  select * into _campaign from public.campaigns where id = _entry.campaign_id;

  if _approve then
    if public.compute_entry_eligibility(_entry_id) <> 'eligible' then
      raise exception 'This entry does not meet the eligibility rules';
    end if;
    if _campaign.referrals_required is null then
      raise exception 'The number of required referrals is not set for this campaign';
    end if;
    select count(*) into _open_tasks
    from public.campaign_tasks t
    where t.campaign_id = _entry.campaign_id and t.required and t.proof <> 'auto'
      and not exists (
        select 1 from public.task_submissions s
        where s.entry_id = _entry_id and s.task_id = t.id and s.review_status = 'approved'
      );
    if _open_tasks > 0 then
      raise exception '% required task(s) are not approved yet', _open_tasks;
    end if;
    select count(*) into _verified
    from public.referrals r
    where r.campaign_id = _entry.campaign_id and r.referrer_id = _entry.user_id and r.status = 'verified';
    if _verified < _campaign.referrals_required then
      raise exception 'Only % of % required referrals are verified', _verified, _campaign.referrals_required;
    end if;
  end if;

  update public.entries
  set status = case when _approve then 'approved' else 'rejected' end::public.entry_status,
      reviewed_by = _uid, reviewed_at = now(), review_note = _note
  where id = _entry_id;
  perform public.log_admin_action('entry_' || case when _approve then 'approved' else 'rejected' end,
    'entries', _entry_id, jsonb_build_object('note', _note));
end;
$$;
revoke execute on function public.review_entry(uuid, boolean, text) from public, anon;
grant execute on function public.review_entry(uuid, boolean, text) to authenticated;

-- ========== The draw ==========
-- Random and replayable: the pool is fixed first, then a seed comes from the database's secure random source, and
-- entries are ordered by sha256(seed:entry_id). The seed and the pool are stored, so anyone holding the record can
-- recompute the order.
create function public.run_draw(_campaign_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_admin();
  _campaign public.campaigns%rowtype;
  _already integer;
  _slots integer;
  _pool uuid[];
  _seed text;
  _draw_id uuid;
  _selected integer;
begin
  select * into _campaign from public.campaigns where id = _campaign_id for update;
  if not found then
    raise exception 'Campaign not found';
  end if;
  if _campaign.status not in ('closed', 'drawn') then
    raise exception 'Close the campaign before drawing';
  end if;
  if _campaign.entry_closes_at is null or now() < _campaign.entry_closes_at then
    raise exception 'Entry has not closed yet';
  end if;
  if _campaign.winner_count is null then
    raise exception 'The number of winners is not set for this campaign';
  end if;

  select count(*) into _already from public.winners where campaign_id = _campaign_id;
  _slots := _campaign.winner_count - _already;
  if _slots <= 0 then
    raise exception 'All % winners have already been drawn', _campaign.winner_count;
  end if;

  select coalesce(array_agg(e.id order by e.id), '{}') into _pool
  from public.entries e
  where e.campaign_id = _campaign_id
    and e.status = 'approved'
    and e.eligibility_result = 'eligible'
    and not exists (select 1 from public.winners w where w.campaign_id = _campaign_id and w.user_id = e.user_id)
    and (_campaign.allow_repeat_winners
         or not exists (select 1 from public.winners w where w.user_id = e.user_id));
  if cardinality(_pool) = 0 then
    raise exception 'No approved, eligible entries to draw from';
  end if;

  _seed := encode(extensions.gen_random_bytes(32), 'hex');
  _selected := least(_slots, cardinality(_pool));

  insert into public.draws (campaign_id, drawn_by, method, seed, eligible_entry_ids, eligible_count, eligible_hash,
                            requested_count, selected_count, allow_repeat_winners)
  values (_campaign_id, _uid, 'order by sha256(seed || '':'' || entry_id), take first N', _seed, _pool,
          cardinality(_pool), encode(sha256(convert_to(array_to_string(_pool, ','), 'UTF8')), 'hex'),
          _slots, _selected, _campaign.allow_repeat_winners)
  returning id into _draw_id;

  insert into public.winners (campaign_id, entry_id, user_id, draw_id, draw_position, prize_description)
  select _campaign_id, picked.id, picked.user_id, _draw_id, _already + picked.position,
         coalesce(nullif(concat_ws(' ', _campaign.prize_currency, trim(to_char(_campaign.prize_amount, 'FM999G999G999G990D00'))), ''),
                  _campaign.prize_description)
  from (
    select e.id, e.user_id,
           row_number() over (order by encode(sha256(convert_to(_seed || ':' || e.id::text, 'UTF8')), 'hex'), e.id) as position
    from public.entries e
    where e.id = any (_pool)
  ) picked
  where picked.position <= _selected;

  update public.campaigns set status = 'drawn' where id = _campaign_id;

  perform public.log_admin_action('draw_run', 'draws', _draw_id, jsonb_build_object(
    'campaign_id', _campaign_id,
    'seed', _seed,
    'eligible_count', cardinality(_pool),
    'eligible_entry_ids', to_jsonb(_pool),
    'requested_count', _slots,
    'selected_count', _selected,
    'allow_repeat_winners', _campaign.allow_repeat_winners,
    'winner_entry_ids', (select jsonb_agg(w.entry_id order by w.draw_position) from public.winners w where w.draw_id = _draw_id)
  ));
  return _draw_id;
end;
$$;
revoke execute on function public.run_draw(uuid) from public, anon;
grant execute on function public.run_draw(uuid) to authenticated;

-- ========== Winner consent ==========
create function public.create_winner_consent_link(_winner_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  _token text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  perform public.require_admin();
  update public.winners
  set consent_token_hash = encode(sha256(convert_to(_token, 'UTF8')), 'hex'),
      consent_token_expires_at = now() + interval '14 days'
  where id = _winner_id;
  if not found then
    raise exception 'Winner not found';
  end if;
  perform public.log_admin_action('winner_consent_link_created', 'winners', _winner_id, '{}'::jsonb);
  return _token;
end;
$$;
revoke execute on function public.create_winner_consent_link(uuid) from public, anon;
grant execute on function public.create_winner_consent_link(uuid) to authenticated;

create function public.get_winner_consent_request(_token text)
returns table (campaign text, prize text, win_date date, expires_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select c.name, w.prize_description, w.won_at::date, w.consent_token_expires_at
  from public.winners w
  join public.campaigns c on c.id = w.campaign_id
  where w.consent_token_hash = encode(sha256(convert_to(coalesce(_token, ''), 'UTF8')), 'hex')
    and w.consent_token_expires_at > now()
$$;
revoke execute on function public.get_winner_consent_request(text) from public;
grant execute on function public.get_winner_consent_request(text) to anon, authenticated;

create function public.respond_winner_consent(_token text, _approve boolean, _display_name text default null)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  _winner_id uuid;
begin
  select id into _winner_id from public.winners
  where consent_token_hash = encode(sha256(convert_to(coalesce(_token, ''), 'UTF8')), 'hex')
    and consent_token_expires_at > now()
  for update;
  if not found then
    raise exception 'This link is no longer valid';
  end if;
  perform public.apply_winner_consent(_winner_id, _approve, _display_name, 'private_link');
  return true;
end;
$$;
revoke execute on function public.respond_winner_consent(text, boolean, text) from public;
grant execute on function public.respond_winner_consent(text, boolean, text) to anon, authenticated;

create function public.set_my_winner_consent(_winner_id uuid, _approve boolean, _display_name text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _uid uuid := public.require_user();
begin
  perform 1 from public.winners where id = _winner_id and user_id = _uid for update;
  if not found then
    raise exception 'Winner record not found';
  end if;
  perform public.apply_winner_consent(_winner_id, _approve, _display_name, 'account');
end;
$$;
revoke execute on function public.set_my_winner_consent(uuid, boolean, text) from public, anon;
grant execute on function public.set_my_winner_consent(uuid, boolean, text) to authenticated;

-- The only public view of winners: consented rows, and only these four facts.
create function public.get_public_winners(_limit integer default 100, _offset integer default 0)
returns table (id uuid, chosen_name text, campaign text, prize text, win_date date)
language sql
stable
security definer
set search_path = public
as $$
  select w.id, w.public_display_name, c.name, w.prize_description, w.won_at::date
  from public.winners w
  join public.campaigns c on c.id = w.campaign_id
  where w.consent_status = 'granted' and w.public_display_name is not null
  order by w.won_at desc, w.id
  limit least(greatest(coalesce(_limit, 100), 1), 200)
  offset greatest(coalesce(_offset, 0), 0)
$$;
revoke execute on function public.get_public_winners(integer, integer) from public;
grant execute on function public.get_public_winners(integer, integer) to anon, authenticated;

-- ========== Private proof files ==========
create policy "Users add proof files to their own folder"
on storage.objects for insert to authenticated
with check (bucket_id = 'task-proofs' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users read their own proof files, admins read all"
on storage.objects for select to authenticated
using (
  bucket_id = 'task-proofs'
  and ((storage.foldername(name))[1] = (select auth.uid())::text
       or (select public.has_role((select auth.uid()), 'admin')))
);
