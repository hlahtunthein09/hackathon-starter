-- LOCAL ONLY: controlled-demo role self-selection approved by PO.
-- Apply only after separate exact-target migration approval and history/dry-run checks.
begin;

alter table campusfix.members add column registration_pending boolean not null default false;
alter table campusfix.members add constraint members_pending_inactive check (not registration_pending or not approved);

create table campusfix.registration_ids (
  user_id uuid primary key references campusfix.members(user_id) on delete cascade,
  role text not null check (role in ('student','teacher','staff','office')),
  registration_id text collate "C" not null check (
    char_length(registration_id) between 1 and 64
    and registration_id = btrim(registration_id)
    and registration_id !~ '[[:space:][:cntrl:]]'
  ),
  created_at timestamptz not null default now(),
  unique (role, registration_id)
);
alter table campusfix.registration_ids enable row level security;
revoke all on campusfix.registration_ids from public, anon, authenticated;

create or replace function campusfix.on_signup()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into campusfix.members(user_id,display_name,role,approved,registration_pending)
  values(new.id,
    left(coalesce(nullif(btrim(new.raw_user_meta_data->>'display_name'),''),'Demo member'),60),
    'student',false,true);
  return new;
end $$;
revoke all on function campusfix.on_signup() from public, anon, authenticated;

create function public.campusfix_complete_registration(p_role text, p_registration_id text)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  actor uuid := auth.uid();
  membership campusfix.members%rowtype;
  normalized_id text := btrim(p_registration_id);
begin
  if actor is null then raise exception 'Sign in required' using errcode='42501'; end if;
  if p_role is null or p_role not in ('student','teacher','staff','office')
    or normalized_id is null or char_length(normalized_id) not between 1 and 64
    or normalized_id ~ '[[:space:][:cntrl:]]' then
    raise exception 'Invalid registration' using errcode='22023';
  end if;

  -- Serialize same-account submissions; unique(role,ID) arbitrates different accounts.
  select * into membership from campusfix.members where user_id=actor for update;
  if not found then raise exception 'Membership unavailable' using errcode='42501'; end if;
  if not membership.registration_pending then
    -- A lost response can be retried, but cannot change roles/IDs or reenable an account.
    if membership.approved and membership.role=p_role and exists (
      select 1 from campusfix.registration_ids r
      where r.user_id=actor and r.role=p_role and r.registration_id=normalized_id
    ) then return true; end if;
    raise exception 'Registration is closed for this account' using errcode='42501';
  end if;

  begin
    insert into campusfix.registration_ids(user_id,role,registration_id) values(actor,p_role,normalized_id);
  exception when unique_violation then
    -- Do not expose PostgreSQL's duplicate-key DETAIL containing the private ID.
    raise exception 'ID already registered for this role' using errcode='23505';
  end;
  update campusfix.members set role=p_role,approved=true,registration_pending=false where user_id=actor;
  return true;
end $$;
revoke all on function public.campusfix_complete_registration(text,text) from public, anon, authenticated;
grant execute on function public.campusfix_complete_registration(text,text) to authenticated;

create or replace function public.campusfix_viewer()
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('role',m.role,'displayName',m.display_name,'approved',m.approved,
    'registrationPending',m.registration_pending,'reviewer',
    m.approved and exists(select 1 from campusfix.review_assignments where user_id=m.user_id))
  from campusfix.members m where m.user_id=auth.uid()
$$;

-- The application must not create accounts against the old student-only trigger.
create function public.campusfix_registration_ready()
returns boolean language sql stable set search_path='' as $$ select true $$;
revoke all on function public.campusfix_registration_ready() from public, anon, authenticated;
grant execute on function public.campusfix_registration_ready() to anon, authenticated;

commit;
