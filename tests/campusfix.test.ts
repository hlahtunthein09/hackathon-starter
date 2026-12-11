import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issueInput, announcementInput, transitionInput, parsePostCard, registrationInput, privateNotesSchema } from '../features/campusfix/contracts.ts';

test('issue validation rejects mismatched locations and whitespace', () => {
  const base = { category: 'dorm-electrical', location: 'demo-dorm-a', title: 'Broken fan', body: 'The shared lounge fan does not turn on.', anonymous: true, confidential: false };
  assert.equal(issueInput.safeParse(base).success, true);
  assert.equal(issueInput.safeParse({ ...base, location: 'demo-learning' }).success, false);
  assert.equal(issueInput.safeParse({ ...base, title: '   ' }).success, false);
  assert.equal(issueInput.safeParse({ ...base, category: 'invented' }).success, false);
});
test('announcement audience and transition values are bounded', () => {
  assert.equal(announcementInput.safeParse({ category: 'academic', audience: 'admin', title: 'Notice', body: 'Synthetic announcement content.' }).success, false);
  assert.equal(transitionInput.safeParse({ id: 'not-a-uuid', expected: 'open', next: 'resolved', response: '' }).success, false);
});
test('safe DTO parsing strips raw anonymous ownership and metadata', () => {
  const safe = parsePostCard({ id: '11111111-1111-4111-8111-111111111111', type: 'issue', title: 'Broken fan', body: 'Shared fan needs repair.', category: 'Electrical & appliances', location: 'Demo Dorm A', authorLabel: 'Anonymous student', role: 'student', status: 'open', moderation: 'published', visibility: 'public', createdAt: '2026-12-11T04:00:00Z', starCount: 2, viewerHasStar: false, allowedActions: [], response: null, owner_id: 'SECRET', email: 'private@example.test' });
  assert.equal(JSON.stringify(safe).includes('SECRET'), false);
  assert.equal('email' in safe, false);
});
test('registration accepts a bounded display name and selected demo role', () => {
  const input = { email: 'demo@example.invalid', password: 'synthetic-password', displayName: '  Demo Student A  ', role: 'office', registrationId: '001-TEST' };
  const parsed = registrationInput.parse(input);
  assert.equal(parsed.displayName, 'Demo Student A');
  assert.equal(parsed.role, 'office');
  assert.equal(registrationInput.safeParse({ ...input, displayName: '  ' }).success, false);
  assert.equal(registrationInput.safeParse({ ...input, displayName: 'a'.repeat(61) }).success, false);
});
test('private review DTO excludes flagger and reviewer identity', () => {
  const notes = privateNotesSchema.parse({ flagReasons: ['private_info'], lastDecision: { action: 'hide', reason: 'Synthetic privacy concern', actor_id: 'PRIVATE' }, user_id: 'PRIVATE' });
  assert.equal(JSON.stringify(notes).includes('PRIVATE'), false);
});
