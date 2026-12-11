-- Pass 03A: PO-approved 3 MiB limit, strict read inputs and content-version-bound moderation.
-- Apply only within the separately approved remote batch. Applied history remains unchanged.
begin;
alter table campusfix.post_images drop constraint post_images_byte_size_check;
alter table campusfix.post_images add constraint post_images_byte_size_check check(byte_size between 1 and 3145728);
update storage.buckets set file_size_limit=3145728 where id='campusfix-reports' and not public;
create or replace function public.campusfix_create_with_image(p_input jsonb,p_nonce uuid,p_hash text,p_size integer,p_signature text) returns jsonb language plpgsql security definer set search_path='' as $$
declare secret text; expected text; post uuid; path text:=gen_random_uuid()::text||'.webp';
begin
 if not campusfix.is_member() then raise exception 'Approved membership required' using errcode='42501'; end if;
 if p_nonce is null or p_hash is null or p_size is null or p_signature is null or p_hash !~ '^[a-f0-9]{64}$' or p_size not between 1 and 3145728
 or p_input->>'type' is distinct from 'issue' or p_input->>'category'='uni-academic' or coalesce((p_input->>'confidential')::boolean,false) then raise exception 'Image attachment denied' using errcode='42501'; end if;
 select s.secret into strict secret from campusfix.upload_secrets s where id;
 expected:=encode(extensions.hmac(auth.uid()::text||':'||p_nonce::text||':'||p_hash||':'||p_size::text,secret,'sha256'),'hex');
 if expected<>p_signature then raise exception 'Server image validation required' using errcode='42501'; end if;
 post:=public.campusfix_create(p_input);
 update campusfix.posts set moderation='pending' where id=post;
 insert into campusfix.post_images(post_id,owner_id,nonce,object_path,sha256,byte_size) values(post,auth.uid(),p_nonce,path,p_hash,p_size);
 return jsonb_build_object('postId',post,'objectPath',path);
end $$;
create or replace function public.campusfix_discover(p_mode text default 'home',p_filters jsonb default '{}'::jsonb,p_id uuid default null) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare data jsonb; result jsonb;
begin
 if p_mode is null or p_mode not in ('home','relevant','mine','review') or p_filters is null or jsonb_typeof(p_filters)<>'object' then raise exception 'Invalid discovery parameters' using errcode='22023'; end if;
 if exists(select 1 from jsonb_each(p_filters) f where f.key not in ('q','group','category','status','type','sort','offset') or jsonb_typeof(f.value)<>case when f.key='offset' then 'number' else 'string' end) then raise exception 'Invalid discovery filter shape' using errcode='22023'; end if;
 data:=public.campusfix_discover_base(p_mode,p_filters,p_id);
 select coalesce(jsonb_agg(item||jsonb_build_object('image',coalesce((select jsonb_build_object('src','/api/posts/'||i.post_id::text||'/image','width',i.width,'height',i.height,'alt','Uploaded image illustrating this issue report') from campusfix.post_images i where i.post_id=(item->>'id')::uuid and public.campusfix_storage_permission(i.object_path,'read')),item->'image')) order by ord),'[]'::jsonb)
 into result from jsonb_array_elements(data->'posts') with ordinality as items(item,ord);
 return jsonb_build_object('posts',result,'hasMore',data->'hasMore');
end $$;
create or replace function public.campusfix_feed(p_mode text default 'home',p_id uuid default null,p_offset integer default 0) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if p_offset is null then raise exception 'Feed offset required' using errcode='22023'; end if;
 return public.campusfix_discover(p_mode,jsonb_build_object('offset',p_offset),p_id)->'posts';
end $$;
alter function public.campusfix_moderate(uuid,text,text) rename to campusfix_moderate_legacy;
revoke all on function public.campusfix_moderate_legacy(uuid,text,text) from public,anon,authenticated;
create function public.campusfix_moderate(p_id uuid,p_action text,p_reason text,p_version integer) returns void language plpgsql security definer set search_path='' as $$
declare p campusfix.posts;
begin
 select * into strict p from campusfix.posts where id=p_id for update;
 if not campusfix.can_review(p) then raise exception 'Independent reviewer required' using errcode='42501'; end if;
 if p_version is distinct from p.version then raise exception 'Reviewed content changed; refresh first' using errcode='40001'; end if;
 perform public.campusfix_moderate_legacy(p_id,p_action,p_reason);
end $$;
revoke all on function public.campusfix_moderate(uuid,text,text,integer) from public,anon,authenticated;
grant execute on function public.campusfix_moderate(uuid,text,text,integer) to authenticated;
commit;
