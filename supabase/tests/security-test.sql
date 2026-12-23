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

-- Free session
set role authenticated; select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
update public.profiles set trial_ends_at = now() + interval '1 year', trial_started_at = now(), trial_card_at = now();
select 'T13 user cannot read trial_cards' t, count(*) = 0 as pass from public.trial_cards;
select 'T14 user cannot call grant_trial (ERROR expected)' t; select public.grant_trial('11111111-1111-1111-1111-111111111111','h1');
select 'T15 user cannot call start_trial (ERROR expected)' t; select public.start_trial('11111111-1111-1111-1111-111111111111',999);
reset role; select 'T16 user cannot give themselves a session' t, count(*) = 0 as pass from public.profiles where trial_started_at is not null;
set role service_role;
select 'T17 no card, no session' t, public.start_trial('11111111-1111-1111-1111-111111111111',30) is null as pass;
select 'T18 new card unlocks' t, public.grant_trial('11111111-1111-1111-1111-111111111111','h1') as pass;
select 'T19 repeated webhook is fine' t, public.grant_trial('11111111-1111-1111-1111-111111111111','h1') as pass;
select 'T20 same card, other user: refused' t, not public.grant_trial('22222222-2222-2222-2222-222222222222','h1') as pass;
select 'T21 refused user cannot start' t, public.start_trial('22222222-2222-2222-2222-222222222222',30) is null as pass;
select 'T22 starts for 30 minutes' t, public.start_trial('11111111-1111-1111-1111-111111111111',30) between now() + interval '29 min' and now() + interval '31 min' as pass;
update public.profiles set trial_ends_at = now() - interval '1 min' where id='11111111-1111-1111-1111-111111111111';
select 'T23 cannot restart after it ends' t, public.start_trial('11111111-1111-1111-1111-111111111111',30) < now() as pass;
reset role;
delete from auth.users where id='11111111-1111-1111-1111-111111111111';
select 'T24 card memory survives account deletion' t, count(*) = 1 as pass from public.trial_cards;
