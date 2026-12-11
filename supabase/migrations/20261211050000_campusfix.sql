-- LOCAL ONLY: PO approval required before application to the verified target.
begin;
create schema if not exists campusfix;
revoke all on schema campusfix from public, anon, authenticated;

create table campusfix.members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 60),
  role text not null default 'student' check (role in ('student','teacher','staff','office')),
  approved boolean not null default false
);
create table campusfix.categories (
  id text primary key, label text not null, group_name text not null check (group_name in ('Dormitory','University')),
  service text not null, location_required boolean not null
);
create table campusfix.locations (id text primary key, label text not null, group_name text not null);
create table campusfix.service_assignments (
  id bigint generated always as identity primary key,
  user_id uuid not null references campusfix.members(user_id) on delete cascade,
  service text not null check(service in ('dorm-maintenance','it','dorm-management','facilities','academic-office','student-office')),
  location_id text references campusfix.locations(id),
  unique nulls not distinct(user_id, service, location_id)
);
create table campusfix.review_assignments (
  user_id uuid references campusfix.members(user_id) on delete cascade,
  service text not null check(service in ('dorm-maintenance','it','dorm-management','facilities','academic-office','student-office','announcements')),
  primary key(user_id,service)
);
insert into campusfix.categories values
 ('dorm-electrical','Electrical & appliances','Dormitory','dorm-maintenance',true),
 ('dorm-water','Water & plumbing','Dormitory','dorm-maintenance',true),
 ('dorm-furniture','Furniture & room facilities','Dormitory','dorm-maintenance',true),
 ('dorm-internet','Internet & connectivity','Dormitory','it',true),
 ('dorm-cleanliness','Cleanliness & shared areas','Dormitory','dorm-management',true),
 ('dorm-other','Other','Dormitory','dorm-management',true),
 ('uni-classroom','Classroom & equipment','University','facilities',true),
 ('uni-it','IT & internet','University','it',false),
 ('uni-academic','Academic & teaching feedback','University','academic-office',false),
 ('uni-admin','Administration & student services','University','student-office',false),
 ('uni-facilities','Campus facilities & cleanliness','University','facilities',true),
 ('uni-other','Other','University','student-office',false);
insert into campusfix.locations values
 ('demo-dorm-a','Demo Dorm A','Dormitory'),('demo-dorm-b','Demo Dorm B','Dormitory'),
 ('demo-learning','Demo Learning Building','University'),('demo-campus','Demo Campus Shared Areas','University');

create table campusfix.posts (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references campusfix.members(user_id),
 author_role text not null check(author_role in ('student','teacher','staff','office')),
 author_name text not null, type text not null check(type in ('issue','announcement')),
 category_id text references campusfix.categories(id), announcement_category text check(announcement_category in ('academic','service','administrative')),
 location_id text references campusfix.locations(id),
 title text not null check(char_length(btrim(title)) between 3 and 100),
 body text not null check(char_length(btrim(body)) between 10 and 1500),
 anonymous boolean not null default false,
 visibility text not null check(visibility in ('public','confidential')),
 moderation text not null check(moderation in ('published','pending','hidden')),
 status text check(status in ('open','in_progress','resolved')),
 audience text check(audience in ('all','student','teacher','staff','office')),
 created_at timestamptz not null default now(), reviewed_at timestamptz,
 check(visibility <> 'confidential' or moderation <> 'published'),
 check((type='issue' and category_id is not null and announcement_category is null and status is not null and audience is null)
    or (type='announcement' and category_id is null and announcement_category is not null and status is null and audience is not null
        and not anonymous and visibility='public' and location_id is null))
);
create index posts_recent on campusfix.posts(created_at desc,id desc);
create index posts_owner on campusfix.posts(owner_id);
create table campusfix.supports (
 post_id uuid references campusfix.posts(id) on delete cascade,
 user_id uuid references campusfix.members(user_id) on delete cascade, primary key(post_id,user_id)
);
create table campusfix.flags (
 post_id uuid references campusfix.posts(id) on delete cascade,
 user_id uuid references campusfix.members(user_id) on delete cascade,
 reason text not null check(reason in ('unrelated','spam','harassment','misleading','private_info','wrong_category')),
 created_at timestamptz not null default now(), dismissed boolean not null default false,
 primary key(post_id,user_id)
);
create table campusfix.issue_events (
 id bigint generated always as identity primary key, post_id uuid not null references campusfix.posts(id),
 actor_id uuid not null references campusfix.members(user_id), actor_name text not null, actor_role text not null,
 action text not null check(action in ('in_progress','resolved','open','respond')),
 body text not null check(char_length(body)<=1000), created_at timestamptz not null default now()
);
create index issue_events_post on campusfix.issue_events(post_id,id desc);
create table campusfix.moderation_events (
 id bigint generated always as identity primary key, post_id uuid not null references campusfix.posts(id),
 actor_id uuid not null references campusfix.members(user_id), action text not null check(action in ('keep','hide','publish')),
 reason text not null check(char_length(btrim(reason)) between 3 and 500), created_at timestamptz not null default now()
);

-- Defense in depth: no raw API privileges, no permissive raw-table policies.
do $$ declare t record; begin
 for t in select tablename from pg_tables where schemaname='campusfix' loop
   execute format('alter table campusfix.%I enable row level security',t.tablename);
   execute format('revoke all on campusfix.%I from public, anon, authenticated',t.tablename);
 end loop;
end $$;
revoke all on all sequences in schema campusfix from public,anon,authenticated;

-- Registration never grants posting access, privileges or assignments.
create function campusfix.on_signup() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into campusfix.members(user_id,display_name) values(new.id,
 left(coalesce(nullif(btrim(new.raw_user_meta_data->>'display_name'),''),'Demo member'),60));
 return new;
end $$;
revoke all on function campusfix.on_signup() from public,anon,authenticated;
create trigger campusfix_signup after insert on auth.users for each row execute function campusfix.on_signup();
insert into campusfix.members(user_id,display_name) select id,'Demo member' from auth.users on conflict do nothing;

create function campusfix.is_member() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from campusfix.members where user_id=auth.uid() and approved)
$$;
create function campusfix.can_review(p campusfix.posts) returns boolean language sql stable security definer set search_path='' as $$
 select campusfix.is_member() and p.owner_id <> auth.uid() and exists(
 select 1 from campusfix.review_assignments r where r.user_id=auth.uid() and r.service=
 case when p.type='announcement' then 'announcements' else (select service from campusfix.categories where id=p.category_id) end)
$$;
create function campusfix.can_respond(p campusfix.posts) returns boolean language sql stable security definer set search_path='' as $$
 select campusfix.is_member() and p.type='issue' and p.visibility='public' and p.moderation='published'
 and exists(select 1 from campusfix.members m join campusfix.service_assignments s on s.user_id=m.user_id
 join campusfix.categories c on c.service=s.service where m.user_id=auth.uid() and m.role in ('staff','office')
 and c.id=p.category_id and (s.location_id is null or s.location_id=p.location_id))
$$;
revoke all on function campusfix.is_member(),campusfix.can_review(campusfix.posts),campusfix.can_respond(campusfix.posts) from public,anon,authenticated;

create function public.campusfix_viewer() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('role',m.role,'displayName',m.display_name,'approved',m.approved,'reviewer',
 m.approved and exists(select 1 from campusfix.review_assignments where user_id=m.user_id))
 from campusfix.members m where m.user_id=auth.uid()
$$;

-- All feeds and detail share exactly one safe projection. No raw owner IDs leave this function.
create function public.campusfix_feed(p_mode text default 'home',p_id uuid default null,p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if p_mode not in ('home','relevant','mine','review') or p_offset<0 or p_offset>10000 then raise exception 'Invalid feed'; end if;
 if p_mode<>'home' and not campusfix.is_member() then raise exception 'Approved demo membership required' using errcode='42501'; end if;
 select coalesce(jsonb_agg(q.dto order by q.created_at desc,q.id desc),'[]'::jsonb) into result from (
 select p.id,p.created_at,jsonb_build_object(
 'id',p.id,'type',p.type,'title',p.title,'body',p.body,'category',coalesce(c.label,p.announcement_category),
 'location',l.label,'authorLabel',case when p.anonymous then 'Anonymous '||p.author_role else p.author_name end,
 'role',p.author_role,'status',p.status,'moderation',p.moderation,'visibility',p.visibility,'createdAt',p.created_at,
 'starCount',case when p.visibility='public' and p.moderation='published' then (select count(*) from campusfix.supports where post_id=p.id) else 0 end,
 'viewerHasStar',exists(select 1 from campusfix.supports where post_id=p.id and user_id=auth.uid()),
 'allowedActions',to_jsonb(array_remove(array[
 case when campusfix.is_member() and p.visibility='public' and p.moderation='published' and p.type='issue' then 'star' end,
 case when campusfix.is_member() and p.visibility='public' and p.moderation='published' then 'flag' end,
 case when campusfix.can_respond(p) and p.status<>'resolved' then 'respond' end,
 case when campusfix.is_member() and p.owner_id=auth.uid() and p.type='issue' and p.moderation<>'hidden' and p.status<>'resolved' then 'resolve' end,
 case when campusfix.is_member() and p.owner_id=auth.uid() and p.type='issue' and p.moderation<>'hidden' and p.status='resolved' then 'reopen' end,
 case when campusfix.can_review(p) then 'moderate' end,
 case when campusfix.can_review(p) and p.visibility='public' and p.category_id='uni-academic' and p.moderation='pending' then 'publish' end
 ]::text[],null)),
 'response',(select jsonb_build_object('body',e.body,'authorLabel',
 case when p.anonymous and e.actor_id=p.owner_id then 'Anonymous '||e.actor_role else e.actor_name end,
 'role',e.actor_role,'createdAt',e.created_at) from campusfix.issue_events e
 where e.post_id=p.id and e.body<>'' order by e.id desc limit 1)
 ) dto
 from campusfix.posts p left join campusfix.categories c on c.id=p.category_id left join campusfix.locations l on l.id=p.location_id
 where (p_id is null or p.id=p_id) and (
   (p_mode='home' and p.visibility='public' and p.moderation='published')
   or (p_mode='mine' and p.owner_id=auth.uid())
   or (p_mode='review' and campusfix.can_review(p) and (p_id is not null or (p.visibility='public' and p.moderation='pending') or (p.visibility='confidential' and p.reviewed_at is null) or exists(select 1 from campusfix.flags f where f.post_id=p.id and not f.dismissed)))
   or (p_mode='relevant' and p.visibility='public' and p.moderation='published' and (
       p.owner_id=auth.uid() or campusfix.can_respond(p) or (p.type='announcement' and (p.audience='all' or p.audience=(select role from campusfix.members where user_id=auth.uid())))))
 ) order by p.created_at desc,p.id desc limit 20 offset p_offset
 ) q;
 return result;
end $$;

-- Separate private DTO: flag reasons only for independent reviewers; last decision for owner/reviewer.
create function public.campusfix_private_notes(p_id uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
 'flagReasons',case when campusfix.can_review(p) then
   (select coalesce(jsonb_agg(distinct f.reason),'[]'::jsonb) from campusfix.flags f where f.post_id=p.id and not f.dismissed)
   else '[]'::jsonb end,
 'lastDecision',(select jsonb_build_object('action',e.action,'reason',e.reason) from campusfix.moderation_events e where e.post_id=p.id order by e.id desc limit 1))
 from campusfix.posts p where p.id=p_id and campusfix.is_member() and (p.owner_id=auth.uid() or campusfix.can_review(p))
$$;
revoke all on function public.campusfix_private_notes(uuid) from public,anon,authenticated;
grant execute on function public.campusfix_private_notes(uuid) to authenticated;

create function public.campusfix_create(p_input jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare m campusfix.members; c campusfix.categories; l campusfix.locations; result uuid; kind text:=p_input->>'type';
begin
 if not campusfix.is_member() then raise exception 'Approved demo membership required' using errcode='42501'; end if;
 select * into strict m from campusfix.members where user_id=auth.uid();
 if kind='issue' then
   select * into strict c from campusfix.categories where id=p_input->>'category';
   select * into l from campusfix.locations where id=nullif(p_input->>'location','');
   if (c.location_required and l.id is null) or (nullif(p_input->>'location','') is not null and (l.id is null or l.group_name<>c.group_name)) then raise exception 'Invalid category location'; end if;
   insert into campusfix.posts(owner_id,author_role,author_name,type,category_id,location_id,title,body,anonymous,visibility,moderation,status)
   values(m.user_id,m.role,m.display_name,'issue',c.id,l.id,btrim(p_input->>'title'),btrim(p_input->>'body'),
   coalesce((p_input->>'anonymous')::boolean,false),case when (p_input->>'confidential')::boolean then 'confidential' else 'public' end,
   case when coalesce((p_input->>'confidential')::boolean,false) or c.id='uni-academic' then 'pending' else 'published' end,'open') returning id into result;
 elsif kind='announcement' then
   if not ((m.role='teacher' and p_input->>'category'='academic') or (m.role='staff' and p_input->>'category'='service') or (m.role='office' and p_input->>'category'='administrative')) then raise exception 'Announcement category denied' using errcode='42501'; end if;
   insert into campusfix.posts(owner_id,author_role,author_name,type,announcement_category,title,body,visibility,moderation,audience)
   values(m.user_id,m.role,m.display_name,'announcement',p_input->>'category',btrim(p_input->>'title'),btrim(p_input->>'body'),'public','published',p_input->>'audience') returning id into result;
 else raise exception 'Invalid post type'; end if;
 return result;
end $$;

create function public.campusfix_support(p_id uuid,p_supported boolean) returns void language plpgsql security definer set search_path='' as $$
declare p campusfix.posts;
begin
 if not campusfix.is_member() then raise exception 'Membership required' using errcode='42501'; end if;
 select * into strict p from campusfix.posts where id=p_id for update;
 if p.type<>'issue' or p.visibility<>'public' or p.moderation<>'published' then raise exception 'Support denied' using errcode='42501'; end if;
 if p_supported is null then raise exception 'Support state required'; end if;
 if p_supported then insert into campusfix.supports values(p_id,auth.uid()) on conflict do nothing;
 else delete from campusfix.supports where post_id=p_id and user_id=auth.uid(); end if;
end $$;

create function public.campusfix_transition(p_id uuid,p_expected text,p_next text,p_response text default '') returns void language plpgsql security definer set search_path='' as $$
declare p campusfix.posts; m campusfix.members; response text:=btrim(coalesce(p_response,''));
begin
 if not campusfix.is_member() then raise exception 'Membership required' using errcode='42501'; end if;
 select * into strict p from campusfix.posts where id=p_id for update;
 select * into strict m from campusfix.members where user_id=auth.uid();
 if p.type<>'issue' or p.moderation='hidden' then raise exception 'Transition denied' using errcode='42501'; end if;
 if p_expected is null or p_expected is distinct from p.status then raise exception 'Stale issue status; refresh first' using errcode='40001'; end if;
 if p_next in ('in_progress','respond') then
   if not campusfix.can_respond(p) or p.status='resolved' or (p_next='in_progress' and p.status<>'open') or char_length(response) not between 1 and 1000 then raise exception 'Response denied' using errcode='42501'; end if;
 elsif p_next='resolved' then
   if p.owner_id<>auth.uid() or p.status not in ('open','in_progress') or response<>'' then raise exception 'Owner resolution denied' using errcode='42501'; end if;
 elsif p_next='open' then
   if p.owner_id<>auth.uid() or p.status<>'resolved' or response<>'' then raise exception 'Owner reopening denied' using errcode='42501'; end if;
 else raise exception 'Invalid transition'; end if;
 if p_next<>'respond' then update campusfix.posts set status=p_next where id=p_id; end if;
 insert into campusfix.issue_events(post_id,actor_id,actor_name,actor_role,action,body) values(p_id,m.user_id,m.display_name,m.role,p_next,response);
end $$;

create function public.campusfix_flag(p_id uuid,p_reason text) returns void language plpgsql security definer set search_path='' as $$
declare p campusfix.posts;
begin
 if not campusfix.is_member() then raise exception 'Membership required' using errcode='42501'; end if;
 select * into strict p from campusfix.posts where id=p_id for update;
 if p.visibility<>'public' or p.moderation<>'published' then raise exception 'Flag denied' using errcode='42501'; end if;
 -- An active flag is idempotent; a dismissed flag may be raised again for later concerns.
 insert into campusfix.flags(post_id,user_id,reason) values(p_id,auth.uid(),p_reason)
 on conflict(post_id,user_id) do update set reason=excluded.reason,dismissed=false,created_at=now()
 where campusfix.flags.dismissed;
end $$;

create function public.campusfix_moderate(p_id uuid,p_action text,p_reason text) returns void language plpgsql security definer set search_path='' as $$
declare p campusfix.posts;
begin
 select * into strict p from campusfix.posts where id=p_id for update;
 if not campusfix.can_review(p) then raise exception 'Independent reviewer required' using errcode='42501'; end if;
 if p_action is null then raise exception 'Moderation action required'; end if;
 if p_action='publish' then
   if p.visibility<>'public' or p.category_id is distinct from 'uni-academic' or p.moderation<>'pending' then raise exception 'Publication denied' using errcode='42501'; end if;
   update campusfix.posts set moderation='published' where id=p_id;
 elsif p_action='hide' then update campusfix.posts set moderation='hidden' where id=p_id;
 elsif p_action='keep' then null;
 else raise exception 'Invalid moderation action'; end if;
 insert into campusfix.moderation_events(post_id,actor_id,action,reason) values(p_id,auth.uid(),p_action,btrim(p_reason));
 update campusfix.posts set reviewed_at=now() where id=p_id;
 update campusfix.flags set dismissed=true where post_id=p_id;
end $$;

revoke all on function public.campusfix_viewer(),public.campusfix_feed(text,uuid,integer),public.campusfix_create(jsonb),
 public.campusfix_support(uuid,boolean),public.campusfix_transition(uuid,text,text,text),public.campusfix_flag(uuid,text),public.campusfix_moderate(uuid,text,text)
 from public,anon,authenticated;
grant execute on function public.campusfix_feed(text,uuid,integer) to anon,authenticated;
grant execute on function public.campusfix_viewer(),public.campusfix_create(jsonb),public.campusfix_support(uuid,boolean),
 public.campusfix_transition(uuid,text,text,text),public.campusfix_flag(uuid,text),public.campusfix_moderate(uuid,text,text) to authenticated;
commit;
