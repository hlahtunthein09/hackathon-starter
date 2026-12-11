-- Private Storage, user-scoped object operations, server-attested decoded content.
-- Apply only after separate PO Storage/migration authorization.
begin;
create table campusfix.upload_secrets(id boolean primary key default true check(id),secret text not null default encode(extensions.gen_random_bytes(32),'hex'));
alter table campusfix.upload_secrets enable row level security;
revoke all on campusfix.upload_secrets from public,anon,authenticated;
insert into campusfix.upload_secrets(id) values(true);
create table campusfix.post_images(
 post_id uuid primary key references campusfix.posts(id),owner_id uuid not null references campusfix.members(user_id),
 nonce uuid not null unique,object_path text not null unique,sha256 text not null check(sha256 ~ '^[a-f0-9]{64}$'),
 byte_size integer not null check(byte_size between 1 and 5242880),state text not null default 'pending' check(state in ('pending','ready')),
 width integer check(width between 1 and 8192),height integer check(height between 1 and 8192),created_at timestamptz not null default now()
);
alter table campusfix.post_images enable row level security;
revoke all on campusfix.post_images from public,anon,authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('campusfix-reports','campusfix-reports',false,5242880,array['image/webp']);

create function public.campusfix_storage_permission(p_path text,p_operation text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from campusfix.post_images i join campusfix.posts p on p.id=i.post_id where i.object_path=p_path and p.type='issue' and p.visibility='public' and p.category_id<>'uni-academic' and (
 (p_operation='read' and i.state='ready' and p.moderation='published' and p.withdrawn_at is null)
 or (p_operation='insert' and campusfix.is_member() and i.owner_id=auth.uid() and i.state='pending' and p.moderation='pending' and p.withdrawn_at is null and i.created_at>now()-interval '15 minutes')
 or (p_operation='delete' and campusfix.is_member() and i.owner_id=auth.uid() and i.state='pending')))
$$;
revoke all on function public.campusfix_storage_permission(text,text) from public,anon,authenticated;
grant execute on function public.campusfix_storage_permission(text,text) to anon,authenticated;
create policy campusfix_image_insert on storage.objects for insert to authenticated with check(bucket_id='campusfix-reports' and public.campusfix_storage_permission(name,'insert'));
create policy campusfix_image_read on storage.objects for select to anon,authenticated using(bucket_id='campusfix-reports' and public.campusfix_storage_permission(name,'read'));
create policy campusfix_image_cleanup on storage.objects for delete to authenticated using(bucket_id='campusfix-reports' and public.campusfix_storage_permission(name,'delete'));

create function public.campusfix_create_with_image(p_input jsonb,p_nonce uuid,p_hash text,p_size integer,p_signature text) returns jsonb language plpgsql security definer set search_path='' as $$
declare secret text; expected text; post uuid; path text:=gen_random_uuid()::text||'.webp';
begin
 if not campusfix.is_member() then raise exception 'Approved membership required' using errcode='42501'; end if;
 if p_nonce is null or p_hash is null or p_size is null or p_signature is null or p_hash !~ '^[a-f0-9]{64}$' or p_size not between 1 and 5242880
 or p_input->>'type' is distinct from 'issue' or p_input->>'category'='uni-academic' or coalesce((p_input->>'confidential')::boolean,false) then raise exception 'Image attachment denied' using errcode='42501'; end if;
 select s.secret into strict secret from campusfix.upload_secrets s where id;
 expected:=encode(extensions.hmac(auth.uid()::text||':'||p_nonce::text||':'||p_hash||':'||p_size::text,secret,'sha256'),'hex');
 if expected<>p_signature then raise exception 'Server image validation required' using errcode='42501'; end if;
 post:=public.campusfix_create(p_input);
 update campusfix.posts set moderation='pending' where id=post;
 insert into campusfix.post_images(post_id,owner_id,nonce,object_path,sha256,byte_size) values(post,auth.uid(),p_nonce,path,p_hash,p_size);
 return jsonb_build_object('postId',post,'objectPath',path);
end $$;
create function public.campusfix_finish_image(p_id uuid,p_width integer,p_height integer,p_signature text) returns void language plpgsql security definer set search_path='' as $$
declare i campusfix.post_images; p campusfix.posts; secret text; expected text;
begin
 if not campusfix.is_member() then raise exception 'Approved membership required' using errcode='42501'; end if;
 select * into strict p from campusfix.posts where id=p_id for update;
 select * into strict i from campusfix.post_images where post_id=p_id for update;
 if i.owner_id<>auth.uid() or i.state<>'pending' or p.moderation<>'pending' or p.withdrawn_at is not null or i.created_at<now()-interval '15 minutes'
 or p_width is null or p_height is null or p_width not between 1 and 8192 or p_height not between 1 and 8192 or p_signature is null then raise exception 'Image finalization denied' using errcode='42501'; end if;
 select s.secret into strict secret from campusfix.upload_secrets s where id;
 expected:=encode(extensions.hmac('finish:'||auth.uid()::text||':'||p_id::text||':'||i.object_path||':'||i.sha256||':'||p_width::text||':'||p_height::text,secret,'sha256'),'hex');
 if expected<>p_signature or not exists(select 1 from storage.objects where bucket_id='campusfix-reports' and name=i.object_path) then raise exception 'Validated object required' using errcode='42501'; end if;
 update campusfix.post_images set state='ready',width=p_width,height=p_height where post_id=p_id;
 update campusfix.posts set moderation='published' where id=p_id;
end $$;
create function public.campusfix_image_path(p_id uuid) returns text language sql stable security definer set search_path='' as $$
 select i.object_path from campusfix.post_images i where i.post_id=p_id and public.campusfix_storage_permission(i.object_path,'read')
$$;
revoke all on function public.campusfix_create_with_image(jsonb,uuid,text,integer,text),public.campusfix_finish_image(uuid,integer,integer,text),public.campusfix_image_path(uuid) from public,anon,authenticated;
grant execute on function public.campusfix_create_with_image(jsonb,uuid,text,integer,text),public.campusfix_finish_image(uuid,integer,integer,text) to authenticated;
grant execute on function public.campusfix_image_path(uuid) to anon,authenticated;

-- Extend the safe discovery projection; the existing visibility filter runs first.
alter function public.campusfix_discover(text,jsonb,uuid) rename to campusfix_discover_base;
revoke all on function public.campusfix_discover_base(text,jsonb,uuid) from public,anon,authenticated;
create function public.campusfix_discover(p_mode text default 'home',p_filters jsonb default '{}'::jsonb,p_id uuid default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare data jsonb; result jsonb;
begin
 data:=public.campusfix_discover_base(p_mode,p_filters,p_id);
 select coalesce(jsonb_agg(item||jsonb_build_object('image',coalesce((select jsonb_build_object('src','/api/posts/'||i.post_id::text||'/image','width',i.width,'height',i.height,'alt','Uploaded image illustrating this issue report') from campusfix.post_images i where i.post_id=(item->>'id')::uuid and public.campusfix_storage_permission(i.object_path,'read')),item->'image')) order by ord),'[]'::jsonb)
 into result from jsonb_array_elements(data->'posts') with ordinality as items(item,ord);
 return jsonb_build_object('posts',result,'hasMore',data->'hasMore');
end $$;
revoke all on function public.campusfix_discover(text,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.campusfix_discover(text,jsonb,uuid) to anon,authenticated;
-- The P0 wrapper resolves its dependency by OID; replace it to use the image-aware entry point.
create or replace function public.campusfix_feed(p_mode text default 'home',p_id uuid default null,p_offset integer default 0) returns jsonb language sql stable security definer set search_path='' as $$
 select public.campusfix_discover(p_mode,jsonb_build_object('offset',coalesce(p_offset,0)),p_id)->'posts'
$$;
commit;
