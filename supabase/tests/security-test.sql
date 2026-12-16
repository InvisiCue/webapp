-- Security tests for 0001_init.sql on a plain local Postgres (not Supabase).
-- Run: createdb t && psql -d t -f supabase/tests/supabase-stubs.sql && psql -d t -f supabase/migrations/0001_init.sql && psql -d t -f supabase/tests/security-test.sql
-- Every line with a 'pass' column must show t. The three ERROR lines (RLS violation x2, permission denied) are expected.
\set ON_ERROR_STOP 0
insert into auth.users (id,email) values ('11111111-1111-1111-1111-111111111111','a@x.com'),('22222222-2222-2222-2222-222222222222','b@x.com');
select 'T1 profiles auto-created' t, count(*) = 2 as pass from public.profiles;

-- act as user A
set role authenticated; select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
select 'T2 A sees only own profile' t, count(*) = 1 as pass from public.profiles;
update public.profiles set plan='pro' where id='11111111-1111-1111-1111-111111111111';
reset role; select 'T3 A cannot self-upgrade' t, plan <> 'pro' as pass from public.profiles where id='11111111-1111-1111-1111-111111111111';
set role authenticated; select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
select 'T4 A cannot read device_tokens' t, count(*) = 0 as pass from public.device_tokens;
insert into public.device_tokens (user_id, token_hash) values ('11111111-1111-1111-1111-111111111111','x');
insert into public.usage (user_id, period, ai_answers) values ('11111111-1111-1111-1111-111111111111','2026-12',0);
select 'T5 A cannot call consume_ai_answer' t; select public.consume_ai_answer('11111111-1111-1111-1111-111111111111','2026-12',10);
select 'T6 A cannot read stripe_events/codes' t, (select count(*) from public.stripe_events)+(select count(*) from public.desktop_auth_codes) = 0 as pass;
reset role;

set role anon;
select 'T7 anon sees no profiles' t, count(*) = 0 as pass from public.profiles;
reset role;

set role service_role;
select 'T8 quota counts up' t, public.consume_ai_answer('11111111-1111-1111-1111-111111111111','2026-12',2) = 1 as pass;
select public.consume_ai_answer('11111111-1111-1111-1111-111111111111','2026-12',2);
select 'T9 quota blocks at limit' t, public.consume_ai_answer('11111111-1111-1111-1111-111111111111','2026-12',2) = -1 as pass;
select 'T10 stt session returns remaining secs' t, public.consume_stt_session('22222222-2222-2222-2222-222222222222','2026-12',2,100) = 100 as pass;
select public.add_listen_seconds('22222222-2222-2222-2222-222222222222','2026-12',100);
select 'T11 stt blocks when seconds used' t, public.consume_stt_session('22222222-2222-2222-2222-222222222222','2026-12',5,100) = -1 as pass;
select 'T12 service can read tokens table' t, count(*) >= 0 as pass from public.device_tokens;
reset role;
