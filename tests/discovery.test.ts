import { test } from 'node:test';
import assert from 'node:assert/strict';
import { discoveryInput, editInput, filterHref } from '../features/campusfix/discovery.ts';
test('discovery validates all server filter boundaries', () => {
  assert.equal(discoveryInput.parse({ q: '  fan  ' }).q, 'fan');
  assert.equal(discoveryInput.safeParse({ offset: -1 }).success, false);
  assert.equal(discoveryInput.safeParse({ q: 'x'.repeat(101) }).success, false);
  assert.equal(discoveryInput.safeParse({ category: 'unknown' }).success, false);
  assert.equal(discoveryInput.safeParse({ status: 'private' }).success, false);
});
test('pagination links retain filters and safely encode search text', () => {
  const f=discoveryInput.parse({q:'fan & water',group:'Dormitory',sort:'supported'});
  const url=new URL(filterHref('/relevant',f,12),'http://localhost');
  assert.equal(url.searchParams.get('q'),'fan & water');
  assert.equal(url.searchParams.get('offset'),'12');
  assert.equal(url.searchParams.get('sort'),'supported');
});
test('ordinary edit contract strips attempts to modify trusted fields and routing', () => {
  const value=editInput.parse({id:'11111111-1111-4111-8111-111111111111',version:0,title:'Updated fan',body:'The shared fan is still not working.',anonymous:false,visibility:'public',owner_id:'forged',category:'uni-academic'});
  assert.equal('owner_id' in value,false);assert.equal('anonymous' in value,false);assert.equal('category' in value,false);
  assert.equal(editInput.safeParse({...value,version:-1}).success,false);
});
