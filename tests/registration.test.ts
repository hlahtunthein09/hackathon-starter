import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registrationInput, roles, viewerSchema } from '../features/campusfix/contracts.ts';

const base = { email: 'fictional@example.invalid', password: 'synthetic-password', displayName: 'Demo Person' };

test('all four registration roles preserve their ID as trimmed text', () => {
  for (const role of roles) {
    const parsed = registrationInput.parse({ ...base, role, registrationId: '  0001-A  ', ...(role === 'staff' ? { service: 'it' } : {}) });
    assert.equal(parsed.role, role);
    assert.equal(parsed.registrationId, '0001-A');
  }
});

test('registration rejects missing, invalid or privileged role and ID input', () => {
  for (const role of [undefined, '', 'admin', 'reviewer']) {
    assert.equal(registrationInput.safeParse({ ...base, role, registrationId: '001' }).success, false);
  }
  for (const registrationId of [undefined, '', '   ', 'a'.repeat(65), 'one two', 'a\u0000b', 'a\nb', 123]) {
    assert.equal(registrationInput.safeParse({ ...base, role: 'student', registrationId }).success, false);
  }
});

test('registration never accepts approval or reviewer assignments', () => {
  const parsed = registrationInput.parse({ ...base, role: 'teacher', registrationId: 'T-001', approved: true, reviewer: true });
  assert.equal('approved' in parsed, false);
  assert.equal('reviewer' in parsed, false);
  assert.equal(parsed.service, 'academic-office');
});

test('viewer retains pending state but strips private registration ID', () => {
  const viewer = viewerSchema.parse({ role: 'student', displayName: 'Demo', approved: false, reviewer: false, registrationPending: true, registrationId: 'SECRET-ID' });
  assert.equal(viewer.registrationPending, true);
  assert.equal('registrationId' in viewer, false);
});
