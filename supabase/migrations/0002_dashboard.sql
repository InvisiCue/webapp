-- Dashboards: daily usage, sessions, notes on the web, sign-up source.
-- Run after 0001 in Supabase: SQL Editor > paste > Run. Safe to re-run.

alter table public.profiles add column if not exists source text;
alter table public.device_tokens add column if not exists app_version text;

create table if not exists public.usage_daily (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  ask integer not null default 0,
  suggest integer not null default 0,
  screen integer not null default 0,
  summary integer not null default 0,
  followup integer not null default 0,
  listen_seconds integer not null default 0,
  primary key (user_id, day)
);
create index if not exists usage_daily_day_idx on public.usage_daily (day);

-- One row per listening session. Counts only: no title, no transcript.
create table if not exists public.sessions (
  user_id uuid not null references auth.users (id) on delete cascade,
  id uuid not null,
  started_at timestamptz not null,
  duration_seconds integer not null default 0,
  answers integer not null default 0,
  platform text,
  primary key (user_id, id)
);
create index if not exists sessions_started_idx on public.sessions (user_id, started_at desc);

-- Filled only when the user turns on "Show my notes on the web" in the app.
create table if not exists public.web_notes (
  user_id uuid not null references auth.users (id) on delete cascade,
  device_id uuid not null references public.device_tokens (id) on delete cascade,
  id uuid not null,
  kind text not null check (kind in ('deck', 'meeting')),
  title text not null,
  body text not null,
  noted_at timestamptz not null,
  primary key (device_id, id)
);
create index if not exists web_notes_user_idx on public.web_notes (user_id, noted_at desc);

-- No policies: only the server (service role) can touch these.
alter table public.usage_daily enable row level security;
alter table public.sessions enable row level security;
alter table public.web_notes enable row level security;

create or replace function public.count_usage(p_user uuid, p_mode text, p_seconds integer)
returns void
language sql
set search_path = ''
as $$
  insert into public.usage_daily as u (user_id, day, ask, suggest, screen, summary, followup, listen_seconds)
  values (p_user, (now() at time zone 'utc')::date,
    (p_mode = 'ask')::int, (p_mode = 'suggest')::int, (p_mode = 'screen')::int,
    (p_mode = 'summary')::int, (p_mode = 'followup')::int, greatest(p_seconds, 0))
  on conflict (user_id, day) do update set
    ask = u.ask + excluded.ask, suggest = u.suggest + excluded.suggest, screen = u.screen + excluded.screen,
    summary = u.summary + excluded.summary, followup = u.followup + excluded.followup,
    listen_seconds = u.listen_seconds + excluded.listen_seconds;
$$;

-- Replaces everything one device shares, in one step, so deleting a note in the app deletes it here.
create or replace function public.replace_web_notes(p_user uuid, p_device uuid, p_items jsonb)
returns void
language sql
set search_path = ''
as $$
  delete from public.web_notes where device_id = p_device and user_id = p_user;
  insert into public.web_notes (user_id, device_id, id, kind, title, body, noted_at)
  select distinct on ((i ->> 'id')::uuid) p_user, p_device, (i ->> 'id')::uuid, i ->> 'kind', i ->> 'title', i ->> 'body', (i ->> 'notedAt')::timestamptz
  from jsonb_array_elements(p_items) i;
$$;

-- Business numbers for the founder's page. Totals only.
create or replace function public.admin_stats()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'signups', (select count(*) from public.profiles),
    'cards', (select count(*) from public.profiles where trial_card_at is not null),
    'started', (select count(*) from public.profiles where trial_started_at is not null),
    'everPaid', (select count(*) from public.profiles where stripe_subscription_id is not null),
    'proMonthly', (select count(*) from public.profiles where plan = 'pro' and subscription_status in ('active', 'past_due') and billing_interval is distinct from 'year'),
    'proYearly', (select count(*) from public.profiles where plan = 'pro' and subscription_status in ('active', 'past_due') and billing_interval = 'year'),
    'cancelling', (select count(*) from public.profiles where plan = 'pro' and cancel_at_period_end),
    'pastDue', (select count(*) from public.profiles where subscription_status = 'past_due'),
    'active7', (select count(distinct user_id) from public.usage_daily where day > (now() at time zone 'utc')::date - 7),
    'answers30', (select jsonb_build_object('ask', coalesce(sum(ask), 0), 'suggest', coalesce(sum(suggest), 0), 'screen', coalesce(sum(screen), 0),
        'summary', coalesce(sum(summary), 0), 'followup', coalesce(sum(followup), 0), 'listenSeconds', coalesce(sum(listen_seconds), 0))
        from public.usage_daily where day > (now() at time zone 'utc')::date - 30),
    'signupsByDay', (select coalesce(jsonb_object_agg(d, n), '{}') from (select (created_at at time zone 'utc')::date d, count(*) n from public.profiles
        where created_at > now() - interval '31 days' group by 1) x),
    'sources', (select coalesce(jsonb_agg(jsonb_build_object('source', s, 'signups', n, 'paid', p) order by n desc), '[]') from (
        select coalesce(source, 'Unknown') s, count(*) n, count(*) filter (where stripe_subscription_id is not null) p from public.profiles group by 1 order by 2 desc limit 12) x),
    'versions', (select coalesce(jsonb_agg(jsonb_build_object('version', v, 'platform', f, 'devices', n) order by n desc), '[]') from (
        select coalesce(app_version, 'Unknown') v, coalesce(platform, '') f, count(*) n from public.device_tokens
        where revoked_at is null and last_used_at > now() - interval '30 days' group by 1, 2 order by 3 desc limit 12) x)
  );
$$;

revoke all on function public.count_usage(uuid, text, integer) from public, anon, authenticated;
revoke all on function public.replace_web_notes(uuid, uuid, jsonb) from public, anon, authenticated;
revoke all on function public.admin_stats() from public, anon, authenticated;
grant execute on function public.count_usage(uuid, text, integer) to service_role;
grant execute on function public.replace_web_notes(uuid, uuid, jsonb) to service_role;
grant execute on function public.admin_stats() to service_role;

-- Let the website's server use the tables. Older Supabase projects do this by themselves, newer ones may not.
-- Browsers (anon, authenticated) get nothing here.
grant usage on schema public to service_role;
grant select, insert, update, delete on
  public.profiles, public.trial_cards, public.desktop_auth_codes, public.device_tokens, public.usage,
  public.stripe_events, public.usage_daily, public.sessions, public.web_notes
  to service_role;
grant execute on function public.consume_ai_answer(uuid, text, integer) to service_role;

-- Tell the API about the new tables right away.
notify pgrst, 'reload schema';
