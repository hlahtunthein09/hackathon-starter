import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demoAvatar, demoIssueImage } from '../features/campusfix/demo-presentation.ts';

test('supplied demo portraits retain anonymous and unknown-user boundaries', () => {
  assert.match(demoAvatar('Student A', 'student')!, /student_male_profile/);
  assert.match(demoAvatar('Student B', 'student')!, /student_female_profile/);
  assert.match(demoAvatar('Anonymous Student', 'student')!, /anonymous_profile/);
  assert.equal(demoAvatar('Other student', 'student'), null);
  assert.equal(demoAvatar('Student A', 'staff'), null);
});

test('issue replacements require exact curated ID and original image; no image is invented', () => {
  const image = { src: '/images/Empty_Classroom_with_Glitching_Projection.png', width: 1672, height: 941, alt: 'Old image' };
  assert.equal(demoIssueImage('6772cfbf-3f31-4eff-995f-7b91e62205b1', image)?.src, '/images/demo-final-projector.jpg');
  assert.equal(demoIssueImage('other', image), image);
  assert.equal(demoIssueImage('6772cfbf-3f31-4eff-995f-7b91e62205b1', null), null);
  const upload = { ...image, src: '/api/posts/6772cfbf-3f31-4eff-995f-7b91e62205b1/image' };
  assert.equal(demoIssueImage('6772cfbf-3f31-4eff-995f-7b91e62205b1', upload), upload);
});
