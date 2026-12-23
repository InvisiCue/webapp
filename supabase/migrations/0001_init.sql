-- InvisiCue database schema (Supabase Postgres)
-- Run in Supabase: SQL Editor → paste → Run. Safe to re-run.

-- 1. Profiles: one row per user, created automatically on sign-up.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  stripe_customer_id text unique,
  stripe_subscription_id text,
  subscription_status text,
  billing_interval text,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Free 30-minute session. A card is saved first; the clock starts when the user presses Start in the app.
alter table public.profiles add column if not exists trial_card_at timestamptz;
alter table public.profiles add column if not exists trial_card_reused boolean not null default false;
alter table public.profiles add column if not exists trial_started_at timestamptz;
alter table public.profiles add column if not exists trial_ends_at timestamptz;

-- One free session per card. Holds only a hash of Stripe's card fingerprint, and outlives account deletion on purpose.
create table if not exists public.trial_cards (
  card_hash text primary key,
  created_at timestamptz not null default now()
);

-- 2. Desktop sign-in: one-time codes (PKCE) and long-lived device tokens. Only hashes are stored.
create table if not exists public.desktop_auth_codes (
  code_hash text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  code_challenge text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.device_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  token_hash text not null unique,
  device_name text not null default 'Desktop app',
  platform text,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  expires_at timestamptz not null,
  revoked_at timestamptz
);
create index if not exists device_tokens_user_idx on public.device_tokens (user_id);

-- 3. Monthly usage counters (period = 'YYYY-MM', UTC).
create table if not exists public.usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  period text not null,
  ai_answers integer not null default 0,
  listen_seconds integer not null default 0,
  stt_sessions integer not null default 0,
  primary key (user_id, period)
);

-- 4. Stripe webhook idempotency.
create table if not exists public.stripe_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);

-- Row Level Security: users may read only their own profile. Everything else is server-only (service role).
alter table public.profiles enable row level security;
alter table public.desktop_auth_codes enable row level security;
alter table public.device_tokens enable row level security;
alter table public.usage enable row level security;
alter table public.stripe_events enable row level security;
alter table public.trial_cards enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);

-- Create a profile when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- People who signed up before this file was run get their profile now.
insert into public.profiles (id, email, created_at)
select id, email, coalesce(created_at, now()) from auth.users
on conflict (id) do nothing;

-- Atomic usage helpers (called only by the server with the service role).
create or replace function public.consume_ai_answer(p_user uuid, p_period text, p_limit integer)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  v integer;
begin
  insert into public.usage (user_id, period) values (p_user, p_period) on conflict do nothing;
  update public.usage set ai_answers = ai_answers + 1
    where user_id = p_user and period = p_period and ai_answers < p_limit
    returning ai_answers into v;
  return coalesce(v, -1); -- -1 means the limit is reached
end;
$$;

create or replace function public.consume_stt_session(p_user uuid, p_period text, p_session_limit integer, p_seconds_limit integer)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  v integer;
begin
  insert into public.usage (user_id, period) values (p_user, p_period) on conflict do nothing;
  update public.usage set stt_sessions = stt_sessions + 1
    where user_id = p_user and period = p_period
      and stt_sessions < p_session_limit and listen_seconds < p_seconds_limit
    returning p_seconds_limit - listen_seconds into v;
  return coalesce(v, -1); -- remaining seconds, or -1 if over the limit
end;
$$;

create or replace function public.add_listen_seconds(p_user uuid, p_period text, p_seconds integer)
returns void
language sql
set search_path = ''
as $$
  insert into public.usage (user_id, period, listen_seconds) values (p_user, p_period, greatest(p_seconds, 0))
  on conflict (user_id, period) do update set listen_seconds = public.usage.listen_seconds + greatest(excluded.listen_seconds, 0);
$$;

-- Records the saved card and unlocks the free session, once per card. Returns true when unlocked.
create or replace function public.grant_trial(p_user uuid, p_card_hash text)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  fresh integer;
begin
  -- Webhooks can arrive twice: a user who already has a session keeps it.
  if exists (select 1 from public.profiles where id = p_user and trial_card_at is not null) then
    return true;
  end if;
  insert into public.trial_cards (card_hash) values (p_card_hash) on conflict do nothing;
  get diagnostics fresh = row_count;
  if fresh = 0 then
    update public.profiles set trial_card_reused = true, updated_at = now() where id = p_user;
    return false;
  end if;
  update public.profiles set trial_card_at = now(), trial_card_reused = false, updated_at = now() where id = p_user;
  return true;
end;
$$;

-- Starts the clock. Works once per user; later calls return the original end time.
create or replace function public.start_trial(p_user uuid, p_minutes integer)
returns timestamptz
language plpgsql
set search_path = ''
as $$
declare
  v timestamptz;
begin
  update public.profiles
    set trial_started_at = now(), trial_ends_at = now() + make_interval(mins => p_minutes), updated_at = now()
    where id = p_user and trial_card_at is not null and trial_started_at is null;
  select trial_ends_at into v from public.profiles where id = p_user;
  return v; -- null when no card is saved
end;
$$;

-- Never let browsers call these through the public API.
revoke all on function public.consume_ai_answer(uuid, text, integer) from public, anon, authenticated;
revoke all on function public.consume_stt_session(uuid, text, integer, integer) from public, anon, authenticated;
revoke all on function public.add_listen_seconds(uuid, text, integer) from public, anon, authenticated;
revoke all on function public.grant_trial(uuid, text) from public, anon, authenticated;
revoke all on function public.start_trial(uuid, integer) from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
-- Only the server (service role) may call the usage functions.
grant execute on function public.consume_ai_answer(uuid, text, integer) to service_role;
grant execute on function public.consume_stt_session(uuid, text, integer, integer) to service_role;
grant execute on function public.add_listen_seconds(uuid, text, integer) to service_role;
grant execute on function public.grant_trial(uuid, text) to service_role;
grant execute on function public.start_trial(uuid, integer) to service_role;
