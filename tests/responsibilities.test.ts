import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registrationDetailsInput, viewerSchema } from '../features/campusfix/contracts.ts';

const base = { registrationId: '001-DEMO' };
test('Teacher and Office registration derive their approved campus-wide responsibilities', () => {
  for (const [role, service] of [['teacher', 'academic-office'], ['office', 'student-office']]) {
    const result = registrationDetailsInput.parse({ ...base, role });
    assert.equal(result.service, service);
    assert.equal(result.location, '');
  }
});
test('Student registration cannot claim a responsibility', () => {
  assert.equal(registrationDetailsInput.safeParse({ ...base, role: 'student' }).success, true);
  assert.equal(registrationDetailsInput.safeParse({ ...base, role: 'student', service: 'it' }).success, false);
  assert.equal(registrationDetailsInput.safeParse({ ...base, role: 'student', location: 'demo-dorm-a' }).success, false);
});
test('Staff must select an allowed service with a matching location scope', () => {
  for (const [service, location] of [['dorm-maintenance', 'demo-dorm-a'], ['dorm-management', 'demo-dorm-b'], ['facilities', 'demo-learning'], ['facilities', 'demo-campus'], ['it', '']]) {
    const parsed = registrationDetailsInput.parse({ ...base, role: 'staff', service, location });
    assert.equal(parsed.service, service);
    assert.equal(parsed.location, location);
  }
  for (const [service, location] of [['', ''], ['dorm-maintenance', ''], ['dorm-management', 'demo-learning'], ['facilities', 'demo-dorm-a'], ['facilities', 'invented'], ['it', 'demo-dorm-a'], ['academic-office', ''], ['student-office', ''], ['moderator', '']]) {
    assert.equal(registrationDetailsInput.safeParse({ ...base, role: 'staff', service, location }).success, false, `${service}/${location}`);
  }
});
test('Teacher and Office cannot forge a different service or restricted building', () => {
  for (const role of ['teacher', 'office']) {
    assert.equal(registrationDetailsInput.safeParse({ ...base, role, service: 'it' }).success, false);
    assert.equal(registrationDetailsInput.safeParse({ ...base, role, location: 'demo-dorm-a' }).success, false);
  }
});
test('viewer exposes only safe responsibility labels and scope, never registration ID or user ID', () => {
  const viewer = viewerSchema.parse({ role: 'staff', displayName: 'Demo', approved: true, reviewer: false, responsibilities: [{ service: 'dorm-maintenance', location: 'demo-dorm-a', user_id: 'SECRET', registrationId: 'SECRET' }] });
  assert.deepEqual(viewer.responsibilities, [{ service: 'dorm-maintenance', location: 'demo-dorm-a' }]);
  assert.equal(JSON.stringify(viewer).includes('SECRET'), false);
});
