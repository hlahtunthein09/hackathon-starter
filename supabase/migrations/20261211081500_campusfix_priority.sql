-- Bounded PO priority extension. Remote execution requires separate exact batch approval.
begin;
alter table campusfix.posts add column priority text;
update campusfix.posts set priority='medium' where type='issue';
alter table campusfix.posts add constraint issue_priority check (
 (type='issue' and priority is not null and priority in ('low','medium','high')) or
 (type='announcement' and priority is null));
alter table campusfix.post_edits add column prior_priority text;
create or replace function public.campusfix_create(p_input jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare m campusfix.members; c campusfix.categories; l campusfix.locations; result uuid; kind text:=p_input->>'type';
begin
 if not campusfix.is_member() then raise exception 'Approved demo membership required' using errcode='42501'; end if;
 select * into strict m from campusfix.members where user_id=auth.uid();
 if p_input ? 'priority' and (jsonb_typeof(p_input->'priority') is distinct from 'string' or p_input->>'priority' not in ('low','medium','high') or kind<>'issue') then raise exception 'Invalid issue priority' using errcode='22023'; end if;
 if kind='issue' then
   select * into strict c from campusfix.categories where id=p_input->>'category';
   select * into l from campusfix.locations where id=nullif(p_input->>'location','');
   if (c.location_required and l.id is null) or (nullif(p_input->>'location','') is not null and (l.id is null or l.group_name<>c.group_name)) then raise exception 'Invalid category location'; end if;
   insert into campusfix.posts(owner_id,author_role,author_name,type,category_id,location_id,title,body,anonymous,visibility,moderation,status,priority)
   values(m.user_id,m.role,m.display_name,'issue',c.id,l.id,btrim(p_input->>'title'),btrim(p_input->>'body'),
   coalesce((p_input->>'anonymous')::boolean,false),case when (p_input->>'confidential')::boolean then 'confidential' else 'public' end,
   case when coalesce((p_input->>'confidential')::boolean,false) or c.id='uni-academic' then 'pending' else 'published' end,'open',coalesce(p_input->>'priority','medium')) returning id into result;
 elsif kind='announcement' then
   if not ((m.role='teacher' and p_input->>'category'='academic') or (m.role='staff' and p_input->>'category'='service') or (m.role='office' and p_input->>'category'='administrative')) then raise exception 'Announcement category denied' using errcode='42501'; end if;
   insert into campusfix.posts(owner_id,author_role,author_name,type,announcement_category,title,body,visibility,moderation,audience)
   values(m.user_id,m.role,m.display_name,'announcement',p_input->>'category',btrim(p_input->>'title'),btrim(p_input->>'body'),'public','published',p_input->>'audience') returning id into result;
 else raise exception 'Invalid post type'; end if;
 return result;
end $$;

create or replace function public.campusfix_discover_base(p_mode text default 'home',p_filters jsonb default '{}'::jsonb,p_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; q text:=btrim(coalesce(p_filters->>'q','')); category text:=coalesce(p_filters->>'category','');
 grp text:=coalesce(p_filters->>'group',''); f_status text:=coalesce(p_filters->>'status','');
 f_priority text:=coalesce(p_filters->>'priority','');
 kind text:=coalesce(p_filters->>'type',''); ordering text:=coalesce(p_filters->>'sort','latest');
 off integer:=coalesce((p_filters->>'offset')::integer,0);
begin
 if p_mode is null or p_mode not in ('home','relevant','mine','review') or off<0 or off>10000 or char_length(q)>100
 or ordering not in ('latest','supported','priority') or f_priority not in ('','low','medium','high') or grp not in ('','Dormitory','University')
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
 and (f_priority='' or p.priority=f_priority)
 and (f_status='' or p.status=f_status) and (kind='' or p.type=kind)
 ), numbered as (
 select e.*,row_number() over(order by case when ordering='priority' then case priority when 'high' then 3 when 'medium' then 2 when 'low' then 1 else 0 end else 0 end desc,case when ordering='supported' then supports else 0 end desc,created_at desc,id desc) as rn from eligible e
 ), page as (select * from numbered where rn>off and rn<=off+12)
 select jsonb_build_object('posts',coalesce((select jsonb_agg(
   (public.campusfix_feed_legacy(p_mode,p.id,0)->0) || jsonb_build_object(
   'priority',p.priority,'categoryId',p.category_id,'locationId',p.location_id,'version',p.version,'editedAt',p.edited_at,'withdrawn',p.withdrawn_at is not null,
   'allowedActions',case when p.withdrawn_at is not null then '[]'::jsonb else
     (public.campusfix_feed_legacy(p_mode,p.id,0)->0->'allowedActions') || case when campusfix.is_member() and p.owner_id=auth.uid() then
     case when p.moderation='hidden' then '["withdraw"]'::jsonb else '["edit","withdraw"]'::jsonb end else '[]'::jsonb end end,
   'image',case when p.withdrawn_at is null and p.visibility='public' and p.moderation='published' then
     (select jsonb_build_object('src',a.path,'width',a.width,'height',a.height,'alt',a.alt) from campusfix.demo_assets a where a.id=p.demo_image_id) else null end
   ) order by p.rn) from page p),'[]'::jsonb),'hasMore',exists(select 1 from numbered where rn>off+12)) into result;
 return result;
end $$;
create or replace function public.campusfix_discover(p_mode text default 'home',p_filters jsonb default '{}'::jsonb,p_id uuid default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare data jsonb; result jsonb;
begin
 if p_mode is null or p_mode not in ('home','relevant','mine','review') or p_filters is null or jsonb_typeof(p_filters)<>'object' then raise exception 'Invalid discovery parameters' using errcode='22023'; end if;
 if exists(select 1 from jsonb_each(p_filters) f where f.key not in ('q','group','category','status','type','priority','sort','offset') or jsonb_typeof(f.value)<>case when f.key='offset' then 'number' else 'string' end) then raise exception 'Invalid discovery filter shape' using errcode='22023'; end if;
 data:=public.campusfix_discover_base(p_mode,p_filters,p_id);
 select coalesce(jsonb_agg(item||jsonb_build_object('image',coalesce((select jsonb_build_object('src','/api/posts/'||i.post_id::text||'/image','width',i.width,'height',i.height,'alt','Uploaded image illustrating this issue report') from campusfix.post_images i where i.post_id=(item->>'id')::uuid and public.campusfix_storage_permission(i.object_path,'read')),item->'image')) order by ord),'[]'::jsonb)
 into result from jsonb_array_elements(data->'posts') with ordinality as items(item,ord);
 return jsonb_build_object('posts',result,'hasMore',data->'hasMore');
end $$;
create or replace function public.campusfix_edit(p_id uuid,p_version integer,p_title text,p_body text,p_priority text) returns void language plpgsql security definer set search_path='' as $$
declare p campusfix.posts;
begin
 if not campusfix.is_member() then raise exception 'Approved membership required' using errcode='42501'; end if;
 select * into strict p from campusfix.posts where id=p_id for update;
 if p.owner_id<>auth.uid() or p.withdrawn_at is not null or p.moderation='hidden' then raise exception 'Owner edit denied' using errcode='42501'; end if;
 if p_version is distinct from p.version then raise exception 'Stale edit; refresh first' using errcode='40001'; end if;
 if p_title is null or p_body is null or char_length(btrim(p_title)) not between 3 and 100 or char_length(btrim(p_body)) not between 10 and 1500 then raise exception 'Invalid post content'; end if;
 if (p.type='issue' and (p_priority is null or p_priority not in ('low','medium','high'))) or (p.type='announcement' and p_priority is not null) then raise exception 'Invalid issue priority' using errcode='22023'; end if;
 insert into campusfix.post_edits(post_id,actor_id,action,prior_title,prior_body,prior_moderation,prior_priority) values(p_id,auth.uid(),'edit',p.title,p.body,p.moderation,p.priority);
 update campusfix.posts set priority=coalesce(p_priority,priority),title=btrim(p_title),body=btrim(p_body),edited_at=now(),version=version+1,
 moderation=case when category_id='uni-academic' then 'pending' else moderation end,
 reviewed_at=case when category_id='uni-academic' or visibility='confidential' then null else reviewed_at end where id=p_id;
end $$;

-- Existing four-argument requests retain their current priority.
create or replace function public.campusfix_edit(p_id uuid,p_version integer,p_title text,p_body text) returns void language plpgsql security definer set search_path='' as $$
declare current_priority text;
begin
 if not campusfix.is_member() then raise exception 'Approved membership required' using errcode='42501'; end if;
 select priority into strict current_priority from campusfix.posts where id=p_id for update;
 perform public.campusfix_edit(p_id,p_version,p_title,p_body,current_priority);
end $$;
revoke all on function public.campusfix_edit(uuid,integer,text,text,text) from public,anon,authenticated;
grant execute on function public.campusfix_edit(uuid,integer,text,text,text) to authenticated;

-- Exact curated IDs only; all other issue reports retain the Medium backfill.
update campusfix.posts p set priority=d.priority from (values
('8e9cddca-e82e-4036-b39c-8183ae0ea949'::uuid,'medium'),
('e80b9eb6-cabd-4362-8414-fcb504a36cf2'::uuid,'high'),
('4f2a88ab-5b39-4f3d-8c97-8d53a0d48568'::uuid,'high'),
('6772cfbf-3f31-4eff-995f-7b91e62205b1'::uuid,'medium'),
('772e9bbd-1b15-4d16-a8c7-5b047fd5a942'::uuid,'high'),
('fb2d9db1-fb53-455e-9685-b54bd953ebee'::uuid,'medium'),
('43784e84-8eee-422c-89f6-9f6530f9f222'::uuid,'low'),
('cc271d36-12b2-4ed1-a7a2-76c04fa429b9'::uuid,'low'),
('5853454f-97e4-4aa9-bb26-c47489c5267f'::uuid,'high'),
('bdf56f61-ffda-4b9c-9917-06ced34dffc7'::uuid,'low'),
('15f6d9ef-eda3-4b00-b257-1dd12958af1d'::uuid,'medium'),
('64ce12fe-0453-4ed9-a03f-f689fd67b377'::uuid,'low')) as d(id,priority) where p.id=d.id and p.type='issue';
commit;
