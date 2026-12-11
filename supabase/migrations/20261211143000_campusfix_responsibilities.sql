-- LOCAL ONLY. Requires role_registration first; both remain unapplied pending PO approval.
begin;

create function campusfix.valid_registration_responsibility(p_role text, p_service text, p_location text)
returns boolean language sql stable security definer set search_path='' as $$
  select coalesce(case
    when p_role='student' then p_service='' and p_location=''
    when p_role='teacher' then p_service='academic-office' and p_location=''
    when p_role='office' then p_service='student-office' and p_location=''
    when p_role='staff' and p_service='it' then p_location=''
    when p_role='staff' then exists (
      select 1 from campusfix.locations l where l.id=p_location and (
        (p_service in ('dorm-maintenance','dorm-management') and l.group_name='Dormitory')
        or (p_service='facilities' and l.group_name='University')
      )
    )
    else false end, false)
$$;
revoke all on function campusfix.valid_registration_responsibility(text,text,text) from public, anon, authenticated;

-- Remove the two-argument entry point: no overload may bypass responsibility selection.
drop function public.campusfix_complete_registration(text,text);
create function public.campusfix_complete_registration(p_role text, p_registration_id text, p_service text, p_location text)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  membership campusfix.members%rowtype;
  normalized_id text := btrim(p_registration_id);
  chosen_location text := nullif(p_location,'');
begin
  if actor is null then raise exception 'Sign in required' using errcode='42501'; end if;
  if p_role is null or p_service is null or p_location is null
    or normalized_id is null or char_length(normalized_id) not between 1 and 64
    or normalized_id ~ '[[:space:][:cntrl:]]'
    or not campusfix.valid_registration_responsibility(p_role,p_service,p_location) then
    raise exception 'Invalid registration or responsibility' using errcode='22023';
  end if;

  select * into membership from campusfix.members where user_id=actor for update;
  if not found then raise exception 'Membership unavailable' using errcode='42501'; end if;
  if not membership.registration_pending then
    if not membership.approved or membership.role<>p_role or not exists (
      select 1 from campusfix.registration_ids r
      where r.user_id=actor and r.role=p_role and r.registration_id=normalized_id
    ) then raise exception 'Registration is closed for this account' using errcode='42501'; end if;
    -- Matching retries are read-only. Changed or operator-revoked scope cannot be restored.
    if p_role='student' then
      if exists(select 1 from campusfix.service_assignments where user_id=actor) then
        raise exception 'Registration scope changed' using errcode='42501';
      end if;
    elsif (select count(*) from campusfix.service_assignments where user_id=actor) <> 1 or not exists (
      select 1 from campusfix.service_assignments s where s.user_id=actor
        and s.service=p_service and s.location_id is not distinct from chosen_location
    ) then raise exception 'Registration scope changed' using errcode='42501';
    end if;
    return true;
  end if;

  -- Do not overwrite independent operator provisioning on an incomplete account.
  if exists(select 1 from campusfix.service_assignments where user_id=actor)
    or exists(select 1 from campusfix.review_assignments where user_id=actor) then
    raise exception 'Operator-managed membership requires operator completion' using errcode='42501';
  end if;
  begin
    insert into campusfix.registration_ids(user_id,role,registration_id) values(actor,p_role,normalized_id);
  exception when unique_violation then
    raise exception 'ID already registered for this role' using errcode='23505';
  end;
  if p_role<>'student' then
    insert into campusfix.service_assignments(user_id,service,location_id) values(actor,p_service,chosen_location);
  end if;
  update campusfix.members set role=p_role,approved=true,registration_pending=false where user_id=actor;
  return true;
end $$;
revoke all on function public.campusfix_complete_registration(text,text,text,text) from public, anon, authenticated;
grant execute on function public.campusfix_complete_registration(text,text,text,text) to authenticated;

create or replace function campusfix.can_respond(p campusfix.posts)
returns boolean language sql stable security definer set search_path='' as $$
  select campusfix.is_member() and p.withdrawn_at is null and p.type='issue' and p.visibility='public' and p.moderation='published'
    and exists(select 1 from campusfix.members m
      join campusfix.service_assignments s on s.user_id=m.user_id
      join campusfix.categories c on c.service=s.service
      where m.user_id=auth.uid() and c.id=p.category_id
        and (m.role in ('staff','office') or (m.role='teacher' and c.service='academic-office'))
        and (s.location_id is null or s.location_id=p.location_id))
$$;
revoke all on function campusfix.can_respond(campusfix.posts) from public, anon, authenticated;

create or replace function public.campusfix_viewer()
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('role',m.role,'displayName',m.display_name,'approved',m.approved,
    'registrationPending',m.registration_pending,'reviewer',
    m.approved and exists(select 1 from campusfix.review_assignments where user_id=m.user_id),
    'responsibilities',coalesce((select jsonb_agg(jsonb_build_object('service',s.service,'location',s.location_id)
      order by s.service,s.location_id) from campusfix.service_assignments s where s.user_id=m.user_id),'[]'::jsonb))
  from campusfix.members m where m.user_id=auth.uid()
$$;

-- Stale clients must not create accounts using the superseded registration contract.
create or replace function public.campusfix_registration_ready()
returns boolean language sql stable set search_path='' as $$ select false $$;
create function public.campusfix_responsibilities_ready()
returns boolean language sql stable set search_path='' as $$ select true $$;
revoke all on function public.campusfix_responsibilities_ready() from public, anon, authenticated;
grant execute on function public.campusfix_responsibilities_ready() to anon, authenticated;

commit;
