import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const sql = await readFile(new URL('../supabase/migrations/20261211143000_campusfix_responsibilities.sql', import.meta.url), 'utf8').catch(error => {
  if (error.code === 'ENOENT') return '';
  throw error;
});

// SQL source checks only; real database permission and concurrency tests remain separate.
test('responsibility enrollment replaces the old RPC rather than leaving a bypass overload', () => {
  assert.match(sql, /drop function public\.campusfix_complete_registration\(text,text\)/);
  assert.match(sql, /p_service text, p_location text/);
  assert.match(sql, /revoke all on function public\.campusfix_complete_registration\(text,text,text,text\) from public, anon, authenticated/);
});
test('database role and scope rules reject arbitrary self-assignment', () => {
  assert.match(sql, /p_role='teacher'.*p_service='academic-office'.*p_location=''/);
  assert.match(sql, /p_role='office'.*p_service='student-office'.*p_location=''/);
  assert.match(sql, /p_role='staff'.*p_service='it'.*p_location=''/);
  assert.match(sql, /p_service in \('dorm-maintenance','dorm-management'\).*group_name='Dormitory'/);
  assert.match(sql, /p_service='facilities'.*group_name='University'/);
});
test('registration saves one assignment atomically and retries cannot change scope', () => {
  assert.match(sql, /where user_id=actor for update/);
  assert.match(sql, /s\.service=p_service and s\.location_id is not distinct from chosen_location/);
  assert.match(sql, /insert into campusfix\.service_assignments\(user_id,service,location_id\)/);
  assert.match(sql, /where user_id=actor\) <> 1/);
  assert.doesNotMatch(sql, /insert into campusfix\.review_assignments|delete from campusfix\.service_assignments/);
});
test('teacher responses stay public-only and limited to academic routing', () => {
  const predicate = sql.slice(sql.indexOf('create or replace function campusfix.can_respond'), sql.indexOf('create or replace function public.campusfix_viewer'));
  assert.match(predicate, /p\.visibility='public' and p\.moderation='published'/);
  assert.match(predicate, /m\.role='teacher' and c\.service='academic-office'/);
  assert.match(predicate, /s\.location_id is null or s\.location_id=p\.location_id/);
});
