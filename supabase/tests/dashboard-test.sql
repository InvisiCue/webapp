-- Run after security-test.sql on the same local database. Every pass column must be t; 3 ERROR lines expected.
\set ON_ERROR_STOP 0
insert into auth.users (id,email) values ('33333333-3333-3333-3333-333333333333','c@x.com'),('44444444-4444-4444-4444-444444444444','d@x.com');
insert into public.device_tokens (id,user_id,token_hash,expires_at,last_used_at,app_version,platform) values
 ('aaaaaaaa-0000-0000-0000-000000000001','33333333-3333-3333-3333-333333333333','t1',now()+interval '1 day',now(),'0.1.0','darwin');
set role authenticated; select set_config('request.jwt.claim.sub','33333333-3333-3333-3333-333333333333',false);
select 'D1 no direct reads' t, (select count(*) from public.usage_daily)+(select count(*) from public.sessions)+(select count(*) from public.web_notes) = 0 as pass;
select public.admin_stats(); select public.count_usage('33333333-3333-3333-3333-333333333333','ask',0); select public.replace_web_notes('33333333-3333-3333-3333-333333333333','aaaaaaaa-0000-0000-0000-000000000001','[]');
reset role; set role service_role;
select public.count_usage('33333333-3333-3333-3333-333333333333','ask',0); select public.count_usage('33333333-3333-3333-3333-333333333333','screen',0); select public.count_usage('33333333-3333-3333-3333-333333333333','listen',90);
select 'D2 counts add up' t, ask=1 and screen=1 and suggest=0 and listen_seconds=90 as pass from public.usage_daily;
select public.replace_web_notes('33333333-3333-3333-3333-333333333333','aaaaaaaa-0000-0000-0000-000000000001','[{"id":"bbbbbbbb-0000-0000-0000-000000000001","kind":"deck","title":"A","body":"x","notedAt":"2026-12-23T00:00:00Z"},{"id":"bbbbbbbb-0000-0000-0000-000000000002","kind":"meeting","title":"B","body":"y","notedAt":"2026-12-23T00:00:00Z"}]');
select 'D3 notes saved' t, count(*)=2 as pass from public.web_notes;
select public.replace_web_notes('33333333-3333-3333-3333-333333333333','aaaaaaaa-0000-0000-0000-000000000001','[{"id":"bbbbbbbb-0000-0000-0000-000000000001","kind":"deck","title":"A2","body":"x","notedAt":"2026-12-23T00:00:00Z"}]');
select 'D4 removed in app = removed here' t, count(*)=1 and min(title)='A2' as pass from public.web_notes;
update public.profiles set plan='pro',subscription_status='active',billing_interval='year',stripe_subscription_id='s1',source='producthunt.com' where id='33333333-3333-3333-3333-333333333333';
select 'D5 stats' t, (s->>'proYearly')::int=1 and (s->>'proMonthly')::int=0 and (s->>'active7')::int=1 and (s->'answers30'->>'ask')::int=1 and s->'versions'->0->>'version'='0.1.0' as pass from (select public.admin_stats() s) x;
reset role; delete from auth.users where id='33333333-3333-3333-3333-333333333333';
select 'D6 account deletion clears it all' t, (select count(*) from public.usage_daily)+(select count(*) from public.web_notes)=0 as pass;
