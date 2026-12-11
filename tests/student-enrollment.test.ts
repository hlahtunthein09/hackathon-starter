import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('successful signup redirects to Relevant Feed while login keeps Home', async () => {
  const source = await readFile(new URL('../features/campusfix/actions.ts', import.meta.url), 'utf8');
  const authenticate = source.slice(source.indexOf('export async function authenticate'), source.indexOf('export async function signOut'));
  assert.match(authenticate, /redirect\(mode === 'signup' \? '\/relevant' : '\/'\)/);
  assert.ok(authenticate.indexOf('redirect(') > authenticate.indexOf('} catch'));
});

test('signup migration auto-enrolls only new Students without trusting role metadata', async () => {
  const sql = await readFile(new URL('../supabase/migrations/20261211111000_campusfix_student_enrollment.sql', import.meta.url), 'utf8');
  assert.match(sql, /create or replace function campusfix\.on_signup/);
  assert.match(sql, /user_id,display_name,role,approved/);
  assert.match(sql, /'student',true/);
  assert.doesNotMatch(sql, /raw_user_meta_data\s*->>\s*'(role|approved|reviewer)'/);
  assert.doesNotMatch(sql, /update campusfix\.members|disable row level security|create.*policy|is_member\(/i);
  assert.match(sql, /revoke all on function campusfix\.on_signup\(\) from public,anon,authenticated/);
});
