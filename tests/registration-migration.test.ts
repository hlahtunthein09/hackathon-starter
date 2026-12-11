import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const migration = await readFile(new URL('../supabase/migrations/20261211140000_campusfix_role_registration.sql', import.meta.url), 'utf8');

// Source boundary checks, NOT evidence of executed PostgreSQL permissions or races.
test('additive migration preserves old memberships and enrolls only new accounts as pending', () => {
  assert.match(migration, /registration_pending boolean not null default false/);
  assert.match(migration, /check \(not registration_pending or not approved\)/);
  assert.match(migration, /'student',false,true/);
  assert.doesNotMatch(migration, /raw_user_meta_data\s*->>\s*'(role|approved|registration_id|registrationId)'/);
  assert.doesNotMatch(migration, /update campusfix\.members[^;]+where[^;]+registration_pending\s*=/i);
});

test('registration IDs have no raw API grants and are absent from the viewer projection', () => {
  assert.match(migration, /registration_ids enable row level security/);
  assert.match(migration, /revoke all on campusfix\.registration_ids from public, anon, authenticated/);
  assert.match(migration, /unique \(role, registration_id\)/);
  const viewer = migration.slice(migration.indexOf('create or replace function public.campusfix_viewer'), migration.indexOf('-- The application must not'));
  assert.doesNotMatch(viewer, /registration_ids|registration_id/);
});

test('completion derives actor from session, serializes retries and grants no assignments', () => {
  assert.match(migration, /actor uuid := auth.uid\(\)/);
  assert.match(migration, /where user_id=actor for update/);
  assert.match(migration, /if not membership.registration_pending then/);
  assert.match(migration, /membership.approved and membership.role=p_role/);
  assert.match(migration, /r.user_id=actor and r.role=p_role and r.registration_id=normalized_id/);
  assert.match(migration, /set role=p_role,approved=true,registration_pending=false where user_id=actor/);
  assert.match(migration, /grant execute on function public.campusfix_complete_registration\(text,text\) to authenticated/);
  assert.doesNotMatch(migration, /(?:insert into|update) campusfix\.(?:service_assignments|review_assignments)/);
  assert.match(migration, /exception when unique_violation then/);
});
