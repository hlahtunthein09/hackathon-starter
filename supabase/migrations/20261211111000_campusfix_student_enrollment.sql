begin;
create or replace function campusfix.on_signup() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into campusfix.members(user_id,display_name,role,approved) values(new.id,
 left(coalesce(nullif(btrim(new.raw_user_meta_data->>'display_name'),''),'Demo member'),60),'student',true);
 return new;
end $$;
revoke all on function campusfix.on_signup() from public,anon,authenticated;
commit;
