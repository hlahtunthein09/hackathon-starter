import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseOptions, verifyTarget, creationDecision, assetDefinitions, inspectAsset, buildAssociationSql, assertPreserved, query } from '../scripts/update-demo-content.mjs';

test('default is read-only and apply requires a reviewed manifest digest', () => {
  assert.equal(parseOptions([]).apply, false);
  assert.throws(() => parseOptions(['--apply']));
  assert.throws(() => parseOptions(['--unknown']));
  assert.throws(() => parseOptions(['--apply', '--local-only', '--approved-manifest=' + 'a'.repeat(64)]));
});

test('database adapter forces read-only unless explicitly applying', async () => {
  const calls = [];
  const execute = args => { calls.push(args); return JSON.stringify({ rows: [] }); };
  await query('select true', undefined, execute);
  assert.ok(calls[0].includes('--read-only'));
  assert.ok(!calls[0].includes('--yes'));
  assert.ok(calls[0].includes('--remote=hzjxeltklxfbgdlkspqz'));
  await query('select true', true, execute);
  assert.ok(calls[1].includes('--yes'));
  assert.ok(!calls[1].includes('--read-only'));
});

test('rejects wrong reference, URL, identity and unlinked project', () => {
  const expected = { ref: 'hzjxeltklxfbgdlkspqz', url: 'https://hzjxeltklxfbgdlkspqz.supabase.co', email: 'hlahtuntheinbatman12@gmail.com', linked: true, name: 'hackathon' };
  verifyTarget(expected);
  for (const change of [{ ref: 'wrong' }, { url: expected.url + '/wrong' }, { url: 'http://hzjxeltklxfbgdlkspqz.supabase.co' }, { email: 'wrong' }, { linked: false }, { name: 'wrong' }]) {
    assert.throws(() => verifyTarget({ ...expected, ...change }));
  }
});

test('retry barrier never repeats an uncertain create or adopts an untracked match', () => {
  assert.equal(creationDecision(null, []), 'create');
  assert.throws(() => creationDecision({ state: 'attempted' }, []));
  assert.throws(() => creationDecision(null, [{ id: 'existing' }]));
  assert.equal(creationDecision({ state: 'created', id: 'existing' }, [{ id: 'existing' }]), 'reuse');
  assert.throws(() => creationDecision({ state: 'created', id: 'existing' }, [{ id: 'existing' }, { id: 'other' }]));
});

test('actual supplied images decode and missing/escaping assets fail closed', async () => {
  for (const asset of assetDefinitions) {
    const result = await inspectAsset(asset);
    assert.equal(result.width, 1280);
    assert.equal(result.height, 960);
    assert.equal(result.format, 'jpeg');
  }
  await assert.rejects(inspectAsset({ ...assetDefinitions[0], source: 'missing.jpg' }));
  await assert.rejects(inspectAsset({ ...assetDefinitions[0], source: '../package.json' }));
});

test('association SQL only updates exact IDs and demo_image_id inside a guarded transaction', () => {
  const sql = buildAssociationSql({ snapshot: {}, assets: [], newPostId: '11111111-1111-4111-8111-111111111111', snapshotQuery: "select '{}'::jsonb as snapshot" });
  assert.match(sql, /begin;/);
  assert.match(sql, /serializable/i);
  assert.match(sql, /6772cfbf-3f31-4eff-995f-7b91e62205b1/);
  assert.match(sql, /772e9bbd-1b15-4d16-a8c7-5b047fd5a942/);
  assert.equal((sql.match(/update campusfix.posts set demo_image_id=/g) ?? []).length, 3);
  assert.doesNotMatch(sql, /delete|truncate|set title=|set created_at=/i);
  assert.match(sql, /commit;/);
  assert.throws(() => buildAssociationSql({ snapshot: {}, assets: [], newPostId: "bad'", snapshotQuery: '' }));
});

test('preservation allows only the two approved association changes', () => {
  const before = { posts: [{ id: '6772cfbf-3f31-4eff-995f-7b91e62205b1', demo_image_id: 'projector', title: 'same' }], supports: [], assets: [{ id: 'projector', path: 'original' }] };
  const after = structuredClone(before);
  after.posts[0].demo_image_id = 'final-demo-projector';
  assertPreserved(before, after);
  after.posts[0].title = 'changed';
  assert.throws(() => assertPreserved(before, after));
});
