-- Pass 02 additive migration. Apply only after explicit PO remote-write authorization.
begin;
alter table campusfix.posts add column withdrawn_at timestamptz;
alter table campusfix.posts add column edited_at timestamptz;
alter table campusfix.posts add column version integer not null default 0;
create table campusfix.demo_assets (
 id text primary key, path text not null unique check(path like '/images/%'),
 width integer not null check(width>0), height integer not null check(height>0), alt text not null
);
alter table campusfix.demo_assets enable row level security;
revoke all on campusfix.demo_assets from public,anon,authenticated;
insert into campusfix.demo_assets values
 ('fan','/images/Mitsubishi_Fan_in_a_Worn_Dorm_Room.png',1448,1086,'Illustrative demo photo of a fan in a dormitory room'),
 ('wardrobe','/images/Damaged_Wardrobe_in_Cluttered_Room.png',1086,1448,'Illustrative demo photo of damaged wardrobe doors'),
 ('projector','/images/Empty_Classroom_with_Glitching_Projection.png',1672,941,'Illustrative demo photo of a classroom projection problem'),
 ('plumbing','/images/Leaking_Sink_P-Trap_Plumbing.png',1448,1086,'Illustrative demo photo of leaking sink plumbing'),
 ('aircon','/images/ChatGPT_Image_Dec_11_2026_12_46_57_PM.png',1448,1086,'Illustrative demo photo of water dripping below an air conditioner');
alter table campusfix.posts add column demo_image_id text references campusfix.demo_assets(id);
alter table campusfix.posts add constraint demo_image_eligible check(demo_image_id is null or (type='issue' and visibility='public' and category_id<>'uni-academic'));
create table campusfix.post_edits (
 id bigint generated always as identity primary key,post_id uuid not null references campusfix.posts(id),
 actor_id uuid not null references campusfix.members(user_id),action text not null check(action in ('edit','withdraw')),
 prior_title text not null,prior_body text not null,prior_moderation text not null,created_at timestamptz not null default now()
);
alter table campusfix.post_edits enable row level security;
revoke all on campusfix.post_edits from public,anon,authenticated;
revoke all on sequence campusfix.post_edits_id_seq from public,anon,authenticated;

-- Retain tested projection internally, revoke its old public entry point.
alter function public.campusfix_feed(text,uuid,integer) rename to campusfix_feed_legacy;
revoke all on function public.campusfix_feed_legacy(text,uuid,integer) from public,anon,authenticated;

create or replace function campusfix.can_review(p campusfix.posts) returns boolean language sql stable security definer set search_path='' as $$
 select campusfix.is_member() and p.withdrawn_at is null and p.owner_id<>auth.uid() and exists(
 select 1 from campusfix.review_assignments r where r.user_id=auth.uid() and r.service=
 case when p.type='announcement' then 'announcements' else (select service from campusfix.categories where id=p.category_id) end)
$$;
create or replace function campusfix.can_respond(p campusfix.posts) returns boolean language sql stable security definer set search_path='' as $$
 select campusfix.is_member() and p.withdrawn_at is null and p.type='issue' and p.visibility='public' and p.moderation='published'
 and exists(select 1 from campusfix.members m join campusfix.service_assignments s on s.user_id=m.user_id
 join campusfix.categories c on c.service=s.service where m.user_id=auth.uid() and m.role in ('staff','office')
 and c.id=p.category_id and (s.location_id is null or s.location_id=p.location_id))
$$;
create function campusfix.visible(p campusfix.posts,mode text) returns boolean language sql stable security definer set search_path='' as $$
 select (mode='mine' and campusfix.is_member() and p.owner_id=auth.uid()) or (p.withdrawn_at is null and (
 (mode='home' and p.visibility='public' and p.moderation='published')
 or (mode='relevant' and campusfix.is_member() and p.visibility='public' and p.moderation='published' and
 (p.owner_id=auth.uid() or campusfix.can_respond(p) or (p.type='announcement' and (p.audience='all' or p.audience=(select role from campusfix.members where user_id=auth.uid())))))
 or (mode='review' and campusfix.can_review(p))))
$$;
revoke all on function campusfix.visible(campusfix.posts,text) from public,anon,authenticated;

create function public.campusfix_discover(p_mode text default 'home',p_filters jsonb default '{}'::jsonb,p_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; q text:=btrim(coalesce(p_filters->>'q','')); category text:=coalesce(p_filters->>'category','');
 grp text:=coalesce(p_filters->>'group',''); f_status text:=coalesce(p_filters->>'status','');
 kind text:=coalesce(p_filters->>'type',''); ordering text:=coalesce(p_filters->>'sort','latest');
 off integer:=coalesce((p_filters->>'offset')::integer,0);
begin
 if p_mode is null or p_mode not in ('home','relevant','mine','review') or off<0 or off>10000 or char_length(q)>100
 or ordering not in ('latest','supported') or grp not in ('','Dormitory','University')
 or f_status not in ('','open','in_progress','resolved') or kind not in ('','issue','announcement')
 or (category<>'' and not exists(select 1 from campusfix.categories where id=category)) then raise exception 'Invalid discovery filters'; end if;
 if p_mode<>'home' and not campusfix.is_member() then raise exception 'Approved membership required' using errcode='42501'; end if;
 with eligible as (
 select p.*,case when p.visibility='public' and p.moderation='published' and p.withdrawn_at is null then (select count(*) from campusfix.supports s where s.post_id=p.id) else 0 end as supports
 from campusfix.posts p left join campusfix.categories c on c.id=p.category_id
 where campusfix.visible(p,p_mode) and (p_id is null or p.id=p_id)
 and (p_mode<>'review' or p_id is not null or (p.visibility='public' and p.moderation='pending') or (p.visibility='confidential' and p.reviewed_at is null) or exists(select 1 from campusfix.flags f where f.post_id=p.id and not f.dismissed))
 and (q='' or strpos(lower(p.title||' '||p.body),lower(q))>0)
 and (category='' or p.category_id=category) and (grp='' or c.group_name=grp)
 and (f_status='' or p.status=f_status) and (kind='' or p.type=kind)
 ), numbered as (
 select e.*,row_number() over(order by case when ordering='supported' then supports else 0 end desc,created_at desc,id desc) as rn from eligible e
 ), page as (select * from numbered where rn>off and rn<=off+12)
 select jsonb_build_object('posts',coalesce((select jsonb_agg(
   (public.campusfix_feed_legacy(p_mode,p.id,0)->0) || jsonb_build_object(
   'categoryId',p.category_id,'locationId',p.location_id,'version',p.version,'editedAt',p.edited_at,'withdrawn',p.withdrawn_at is not null,
   'allowedActions',case when p.withdrawn_at is not null then '[]'::jsonb else
     (public.campusfix_feed_legacy(p_mode,p.id,0)->0->'allowedActions') || case when campusfix.is_member() and p.owner_id=auth.uid() then
     case when p.moderation='hidden' then '["withdraw"]'::jsonb else '["edit","withdraw"]'::jsonb end else '[]'::jsonb end end,
   'image',case when p.withdrawn_at is null and p.visibility='public' and p.moderation='published' then
     (select jsonb_build_object('src',a.path,'width',a.width,'height',a.height,'alt',a.alt) from campusfix.demo_assets a where a.id=p.demo_image_id) else null end
   ) order by p.rn) from page p),'[]'::jsonb),'hasMore',exists(select 1 from numbered where rn>off+12)) into result;
 return result;
end $$;
revoke all on function public.campusfix_discover(text,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.campusfix_discover(text,jsonb,uuid) to anon,authenticated;

-- Backward compatible P0 entry point, including visibility after withdrawal.
create function public.campusfix_feed(p_mode text default 'home',p_id uuid default null,p_offset integer default 0)
returns jsonb language sql stable security definer set search_path='' as $$
 select public.campusfix_discover(p_mode,jsonb_build_object('offset',coalesce(p_offset,0)),p_id)->'posts'
$$;
revoke all on function public.campusfix_feed(text,uuid,integer) from public,anon,authenticated;
grant execute on function public.campusfix_feed(text,uuid,integer) to anon,authenticated;

create function public.campusfix_edit(p_id uuid,p_version integer,p_title text,p_body text) returns void language plpgsql security definer set search_path='' as $$
declare p campusfix.posts;
begin
 if not campusfix.is_member() then raise exception 'Approved membership required' using errcode='42501'; end if;
 select * into strict p from campusfix.posts where id=p_id for update;
 if p.owner_id<>auth.uid() or p.withdrawn_at is not null or p.moderation='hidden' then raise exception 'Owner edit denied' using errcode='42501'; end if;
 if p_version is distinct from p.version then raise exception 'Stale edit; refresh first' using errcode='40001'; end if;
 if p_title is null or p_body is null or char_length(btrim(p_title)) not between 3 and 100 or char_length(btrim(p_body)) not between 10 and 1500 then raise exception 'Invalid post content'; end if;
 insert into campusfix.post_edits(post_id,actor_id,action,prior_title,prior_body,prior_moderation) values(p_id,auth.uid(),'edit',p.title,p.body,p.moderation);
 update campusfix.posts set title=btrim(p_title),body=btrim(p_body),edited_at=now(),version=version+1,
 moderation=case when category_id='uni-academic' then 'pending' else moderation end,
 reviewed_at=case when category_id='uni-academic' or visibility='confidential' then null else reviewed_at end where id=p_id;
end $$;
create function public.campusfix_withdraw(p_id uuid,p_version integer) returns void language plpgsql security definer set search_path='' as $$
declare p campusfix.posts;
begin
 if not campusfix.is_member() then raise exception 'Approved membership required' using errcode='42501'; end if;
 select * into strict p from campusfix.posts where id=p_id for update;
 if p.owner_id<>auth.uid() or p.withdrawn_at is not null then raise exception 'Owner withdrawal denied' using errcode='42501'; end if;
 if p_version is distinct from p.version then raise exception 'Stale withdrawal; refresh first' using errcode='40001'; end if;
 insert into campusfix.post_edits(post_id,actor_id,action,prior_title,prior_body,prior_moderation) values(p_id,auth.uid(),'withdraw',p.title,p.body,p.moderation);
 update campusfix.posts set withdrawn_at=now(),moderation='hidden',version=version+1 where id=p_id;
end $$;
revoke all on function public.campusfix_edit(uuid,integer,text,text),public.campusfix_withdraw(uuid,integer) from public,anon,authenticated;
grant execute on function public.campusfix_edit(uuid,integer,text,text),public.campusfix_withdraw(uuid,integer) to authenticated;
commit;
