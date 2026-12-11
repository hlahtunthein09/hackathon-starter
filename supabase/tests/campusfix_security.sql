-- Run with psql against an AUTHORIZED disposable/local Supabase database after migration.
-- Transaction rolls back all synthetic identities/content. Do not run remotely without PO approval.
\set ON_ERROR_STOP on
begin;
insert into auth.users(id,email) values
 ('11111111-1111-4111-8111-111111111111','campusfix-a@example.invalid'),
 ('22222222-2222-4222-8222-222222222222','campusfix-b@example.invalid'),
 ('33333333-3333-4333-8333-333333333333','campusfix-staff@example.invalid'),
 ('44444444-4444-4444-8444-444444444444','campusfix-reviewer@example.invalid'),
 ('55555555-5555-4555-8555-555555555555','campusfix-office@example.invalid'),
 ('66666666-6666-4666-8666-666666666666','campusfix-unmatched@example.invalid');
update campusfix.members set approved=true where user_id in (
 '11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222',
 '33333333-3333-4333-8333-333333333333','44444444-4444-4444-8444-444444444444',
 '55555555-5555-4555-8555-555555555555','66666666-6666-4666-8666-666666666666');
update campusfix.members set role='staff' where user_id in ('33333333-3333-4333-8333-333333333333','66666666-6666-4666-8666-666666666666');
update campusfix.members set role='office' where user_id='55555555-5555-4555-8555-555555555555';
insert into campusfix.service_assignments(user_id,service,location_id) values
 ('33333333-3333-4333-8333-333333333333','dorm-maintenance','demo-dorm-a'),
 ('66666666-6666-4666-8666-666666666666','dorm-maintenance','demo-dorm-b');
insert into campusfix.review_assignments values ('44444444-4444-4444-8444-444444444444','dorm-maintenance');
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
select set_config('campusfix.test.issue',public.campusfix_create('{"type":"issue","category":"dorm-electrical","location":"demo-dorm-a","title":"Synthetic shared fan","body":"Synthetic lounge fan does not start.","anonymous":true,"confidential":false}')::text,true);
select set_config('campusfix.test.private',public.campusfix_create('{"type":"issue","category":"dorm-electrical","location":"demo-dorm-a","title":"Synthetic confidential report","body":"Synthetic private facilities feedback.","anonymous":true,"confidential":true}')::text,true);
do $$ begin
 if public.campusfix_feed('home',current_setting('campusfix.test.issue')::uuid)->0->>'authorLabel'<>'Anonymous student' then raise exception 'Anonymous label failed'; end if;
 if public.campusfix_feed('home')::text ~ '(owner_id|user_id|email|11111111)' then raise exception 'Identity leak'; end if;
 begin update campusfix.members set role='office'; raise exception 'Role escalation succeeded'; exception when insufficient_privilege then null; end;
 begin perform * from campusfix.posts; raise exception 'Raw post read succeeded'; exception when insufficient_privilege then null; end;
 begin perform public.campusfix_create('{"type":"announcement","category":"administrative","audience":"all","title":"Spoof","body":"Synthetic unauthorized notice."}'); raise exception 'Publisher spoof succeeded'; exception when insufficient_privilege then null; end;
 begin perform public.campusfix_moderate(current_setting('campusfix.test.issue')::uuid,'hide','Synthetic reason',0); raise exception 'Ordinary moderation succeeded'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
select public.campusfix_support(current_setting('campusfix.test.issue')::uuid,true);
select public.campusfix_support(current_setting('campusfix.test.issue')::uuid,true);
do $$ begin
 if (public.campusfix_feed('home',current_setting('campusfix.test.issue')::uuid)->0->>'starCount')::integer<>1 then raise exception 'Duplicate support'; end if;
 if public.campusfix_feed('home',current_setting('campusfix.test.private')::uuid)<>'[]'::jsonb or public.campusfix_feed('mine',current_setting('campusfix.test.private')::uuid)<>'[]'::jsonb then raise exception 'Private read leaked'; end if;
 if public.campusfix_private_notes(current_setting('campusfix.test.private')::uuid) is not null then raise exception 'Private notes leaked'; end if;
 begin perform public.campusfix_transition(current_setting('campusfix.test.issue')::uuid,'open','resolved',''); raise exception 'Cross owner resolution succeeded'; exception when insufficient_privilege then null; end;
 begin perform public.campusfix_support(current_setting('campusfix.test.private')::uuid,true); raise exception 'Private support succeeded'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','66666666-6666-4666-8666-666666666666',true);
do $$ begin
 if public.campusfix_feed('relevant',current_setting('campusfix.test.issue')::uuid)<>'[]'::jsonb then raise exception 'Unmatched routing'; end if;
 begin perform public.campusfix_transition(current_setting('campusfix.test.issue')::uuid,'open','in_progress','Synthetic mismatch'); raise exception 'Unmatched response'; exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claim.sub','33333333-3333-4333-8333-333333333333',true);
do $$ begin
 if jsonb_array_length(public.campusfix_feed('relevant',current_setting('campusfix.test.issue')::uuid))<>1 then raise exception 'Assigned routing failed'; end if;
 if public.campusfix_feed('home',current_setting('campusfix.test.private')::uuid)<>'[]'::jsonb then raise exception 'Staff private leak'; end if;
 begin perform public.campusfix_transition(current_setting('campusfix.test.private')::uuid,'open','in_progress','Synthetic private response'); raise exception 'Staff confidential response succeeded'; exception when insufficient_privilege then null; end;
end $$;
select public.campusfix_transition(current_setting('campusfix.test.issue')::uuid,'open','in_progress','Synthetic repair acknowledged.');
do $$ begin
 begin perform public.campusfix_transition(current_setting('campusfix.test.issue')::uuid,'open','in_progress','Synthetic stale response'); raise exception 'Stale transition succeeded'; exception when serialization_failure then null; end;
end $$;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
select public.campusfix_transition(current_setting('campusfix.test.issue')::uuid,'in_progress','resolved','');
do $$ begin
 if public.campusfix_feed('home',current_setting('campusfix.test.issue')::uuid)->0->>'status'<>'resolved' then raise exception 'Resolution not persisted'; end if;
end $$;
select public.campusfix_transition(current_setting('campusfix.test.issue')::uuid,'resolved','open','');
select set_config('request.jwt.claim.sub','55555555-5555-4555-8555-555555555555',true);
select set_config('campusfix.test.announcement',public.campusfix_create('{"type":"announcement","category":"administrative","audience":"student","title":"Synthetic office notice","body":"Synthetic student services announcement."}')::text,true);
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
do $$ begin
 if jsonb_array_length(public.campusfix_feed('relevant',current_setting('campusfix.test.announcement')::uuid))<>1 then raise exception 'Announcement routing failed'; end if;
end $$;
select public.campusfix_flag(current_setting('campusfix.test.issue')::uuid,'private_info');
do $$ begin
 if public.campusfix_private_notes(current_setting('campusfix.test.issue')::uuid) is not null then raise exception 'Flagger learned private notes'; end if;
end $$;
select set_config('request.jwt.claim.sub','44444444-4444-4444-8444-444444444444',true);
do $$ begin
 if public.campusfix_private_notes(current_setting('campusfix.test.issue')::uuid)->'flagReasons' <> '["private_info"]'::jsonb then raise exception 'Review reason missing'; end if;
 if jsonb_array_length(public.campusfix_feed('review',current_setting('campusfix.test.private')::uuid))<>1 then raise exception 'Independent private review failed'; end if;
 begin perform public.campusfix_moderate(current_setting('campusfix.test.private')::uuid,'publish','Synthetic review',0); raise exception 'Confidential published'; exception when insufficient_privilege then null; end;
end $$;
select public.campusfix_moderate(current_setting('campusfix.test.issue')::uuid,'hide','Synthetic private information review.',0);
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
do $$ begin
 if public.campusfix_private_notes(current_setting('campusfix.test.issue')::uuid)->'lastDecision'->>'reason'<>'Synthetic private information review.' then raise exception 'Owner review reason missing'; end if;
 if public.campusfix_private_notes(current_setting('campusfix.test.issue')::uuid)->'flagReasons'<>'[]'::jsonb then raise exception 'Owner learned flag reasons'; end if;
end $$;
set local role anon;
select set_config('request.jwt.claim.sub','',true);
do $$ begin
 if public.campusfix_feed('home',current_setting('campusfix.test.issue')::uuid)<>'[]'::jsonb then raise exception 'Hidden public leak'; end if;
 if public.campusfix_feed('home',current_setting('campusfix.test.private')::uuid)<>'[]'::jsonb then raise exception 'Guest private leak'; end if;
 begin perform public.campusfix_support(current_setting('campusfix.test.issue')::uuid,true); raise exception 'Guest write succeeded'; exception when insufficient_privilege then null; end;
end $$;
rollback;
\echo PASS: transaction-scoped golden path and authorization assertions completed
