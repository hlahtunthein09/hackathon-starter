// Opt-in live release check: four retained fictional accounts and exact-ID report withdrawal.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import sharp from 'sharp';

const ref = 'hzjxeltklxfbgdlkspqz';
const base = 'https://hackathon-starter-lake.vercel.app';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!process.argv.includes('--authorized') || new URL(url).hostname !== `${ref}.supabase.co`) throw Error('Exact authorized target required');
const file = '.env.campusfix-release-acceptance.json';
const specs = {
  student: { service: '', location: '' },
  teacher: { service: 'academic-office', location: '' },
  staff: { service: 'dorm-maintenance', location: 'demo-dorm-a' },
  office: { service: 'student-office', location: '' },
};
let evidence;
try { evidence = JSON.parse(await readFile(file, 'utf8')); }
catch (error) {
  if (error.code !== 'ENOENT') throw error;
  const run = randomUUID().slice(0, 8);
  evidence = { projectRef: ref, base, startedAt: new Date().toISOString(), actors: {}, records: [], checks: [] };
  for (const role of Object.keys(specs)) evidence.actors[role] = {
    email: `campusfix-release-${run}-${role}@example.invalid`, password: randomBytes(24).toString('base64url'),
    registrationId: `SYNTHETIC-${run}-${role}`, displayName: `Release Demo ${role}`, attempted: false,
  };
}
assert.equal(evidence.projectRef, ref);
assert.equal(evidence.base, base);
const save = () => writeFile(file, JSON.stringify(evidence, null, 2), { mode: 0o600 });
await save();
const clients = {}, jars = {};
const guest = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
async function rpc(client, name, args = {}) {
  const result = await client.rpc(name, args);
  if (result.error) throw Error(`${name} failed (${result.error.code})`);
  return result.data;
}
async function denied(client, name, args) {
  const result = await client.rpc(name, args);
  assert.ok(result.error, `${name} must deny`);
  assert.equal(result.error.code, '42501', `${name} must deny by permission, not missing schema`);
}
async function check(name, fn) {
  try { await fn(); evidence.checks.push({ name, status: 'PASS' }); console.log(`PASS: ${name}`); }
  catch (error) { evidence.checks.push({ name, status: 'FAIL', reason: error.message }); throw error; }
  finally { await save(); }
}
const cookie = role => Array.from(jars[role] ?? [], ([name, value]) => `${name}=${value}`).join('; ');
const decode = value => value.replaceAll('&quot;', '"').replaceAll('&#x27;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
async function submit(path, label, values, role) {
  const headers = role ? { cookie: cookie(role) } : {};
  const page = await fetch(base + path, { headers, redirect: 'manual' });
  assert.equal(page.status, 200, 'Actual form page must load');
  const html = await page.text();
  // Same bounded native-form extraction used by the existing HTTP integration suite.
  const form = [...html.matchAll(/<form\b[\s\S]*?<\/form>/g)].find(match => match[0].includes(`aria-label="${label}"`))?.[0];
  assert.ok(form, 'Expected actual application form');
  const body = new FormData();
  for (const tag of form.matchAll(/<input\b[^>]*>/g)) {
    const name = /name="([^"]*)"/.exec(tag[0])?.[1];
    const value = /value="([^"]*)"/.exec(tag[0])?.[1];
    if (name?.startsWith('$ACTION')) body.append(decode(name), decode(value ?? ''));
  }
  for (const [name, value] of Object.entries(values)) body.set(name, value);
  return fetch(base + path, { method: 'POST', headers: { ...headers, origin: base }, body, redirect: 'manual' });
}
async function signIn(role, actor) {
  const jar = new Map();
  jars[role] = jar;
  const client = createServerClient(url, key, { cookies: {
    getAll: () => Array.from(jar, ([name, value]) => ({ name, value })),
    setAll: cookies => cookies.forEach(item => jar.set(item.name, item.value)),
  } });
  const result = await client.auth.signInWithPassword({ email: actor.email, password: actor.password });
  if (result.error) throw Error(`Synthetic ${role} password sign-in failed (${result.error.code})`);
  clients[role] = client;
  return result.data.user;
}
const one = async (client, mode, id) => (await rpc(client, 'campusfix_discover', { p_mode: mode, p_filters: {}, p_id: id })).posts[0];
const issue = { type: 'issue', category: 'dorm-electrical', location: 'demo-dorm-a', title: 'Synthetic release acceptance report', body: 'Fictional shared-space issue used only to verify the corrected demo.', anonymous: true, confidential: false };
async function create(change = {}) {
  const id = await rpc(clients.student, 'campusfix_create', { p_input: { ...issue, ...change } });
  evidence.records.push(id);
  await save();
  return id;
}
const respond = id => ({ p_id: id, p_expected: 'open', p_next: 'respond', p_response: 'Synthetic responder acknowledgement for release verification.' });
let imageId;
try {
  await check('Live responsibility readiness exists before account creation', async () => {
    assert.equal(await rpc(guest, 'campusfix_responsibilities_ready'), true);
  });
  for (const [role, scope] of Object.entries(specs)) await check(`Actual hosted ${role} signup, persisted role, private ID and responsibility`, async () => {
    const actor = evidence.actors[role];
    if (!actor.attempted) {
      actor.attempted = true;
      await save();
      const response = await submit('/auth/sign-up', 'Create account', { mode: 'signup', ...actor, role, ...scope });
      assert.equal(response.status, 303, `${role} signup must redirect after confirmed completion`);
      assert.equal(new URL(response.headers.get('location'), base).pathname, '/relevant');
      actor.signupRedirectVerified = true;
      await save();
    }
    const user = await signIn(role, actor);
    actor.id = user.id;
    const viewer = await rpc(clients[role], 'campusfix_viewer');
    assert.equal(viewer.role, role);
    assert.equal(viewer.approved, true);
    assert.equal(viewer.registrationPending, false);
    assert.equal(viewer.reviewer, false);
    assert.deepEqual(viewer.responsibilities, role === 'student' ? [] : [{ service: scope.service, location: scope.location || null }]);
    assert.ok(!JSON.stringify(viewer).includes(actor.registrationId));
    assert.ok(!JSON.stringify(user.user_metadata).includes(actor.registrationId));
    const args = { p_role: role, p_registration_id: actor.registrationId, p_service: scope.service, p_location: scope.location };
    assert.equal(await rpc(clients[role], 'campusfix_complete_registration', args), true, 'Matching completion retry confirms persisted private registration');
    await denied(clients[role], 'campusfix_complete_registration', { ...args, p_registration_id: actor.registrationId + '-changed' });
    const account = await fetch(base + '/account', { headers: { cookie: cookie(role) } });
    assert.equal(account.status, 200);
    const html = await account.text();
    assert.ok(!html.includes(actor.registrationId), 'Private ID must not appear in account HTML');
    assert.ok(!/Awaiting operator approval|Finish your registration/.test(html));
  });
  await check('Persisted responsibility routing and cross-role/building response denial', async () => {
    const dormA = await create();
    const dormB = await create({ location: 'demo-dorm-b' });
    const admin = await create({ category: 'uni-admin', location: '' });
    assert.ok(await one(clients.staff, 'relevant', dormA));
    assert.equal(await one(clients.staff, 'relevant', dormB), undefined);
    assert.ok(await one(clients.office, 'relevant', admin));
    for (const role of ['student', 'teacher', 'office']) await denied(clients[role], 'campusfix_transition', respond(dormA));
    await denied(clients.staff, 'campusfix_transition', respond(dormB));
    await denied(clients.staff, 'campusfix_transition', respond(admin));
    await rpc(clients.staff, 'campusfix_transition', respond(dormA));
    await rpc(clients.office, 'campusfix_transition', respond(admin));
    assert.equal((await one(guest, 'home', dormA)).response.role, 'staff');
    assert.equal((await one(guest, 'home', admin)).response.role, 'office');
  });
  await check('Teacher academic response follows independent publication and never grants confidential access', async () => {
    const academic = await create({ category: 'uni-academic', location: '', title: 'Synthetic constructive course feedback' });
    const confidential = await create({ category: 'uni-academic', location: '', confidential: true });
    assert.equal(await one(clients.teacher, 'relevant', academic), undefined);
    await denied(clients.teacher, 'campusfix_transition', respond(academic));
    const handoff = JSON.parse(await readFile('.env.campusfix-demo.json', 'utf8'));
    assert.equal(handoff.projectRef, ref);
    await signIn('moderator', handoff.actors.moderator);
    await rpc(clients.moderator, 'campusfix_moderate', { p_id: academic, p_version: 0, p_action: 'publish', p_reason: 'Independent review of synthetic nonidentifying release test content.' });
    assert.ok(await one(clients.teacher, 'relevant', academic));
    await rpc(clients.teacher, 'campusfix_transition', respond(academic));
    assert.equal((await one(guest, 'home', academic)).response.role, 'teacher');
    for (const role of ['teacher', 'staff', 'office']) {
      assert.equal(await one(clients[role], 'home', confidential), undefined);
      await denied(clients[role], 'campusfix_transition', respond(confidential));
    }
  });
  await check('Hosted image form persists sanitized bytes, public association and actual download', async () => {
    const bytes = await sharp({ create: { width: 48, height: 32, channels: 3, background: '#27835f' } }).png().toBuffer();
    const response = await submit('/posts/new', 'Submit issue', {
      type: 'issue', category: 'dorm-electrical', location: 'demo-dorm-a', title: 'Synthetic release image acceptance',
      body: issue.body, synthetic: 'on', anonymous: 'on', priority: 'medium', imageExpected: 'true', image: new File([bytes], 'synthetic.png', { type: 'image/png' }),
    }, 'student');
    assert.equal(response.status, 303, 'Actual hosted image form must confirm publication');
    imageId = new URL(response.headers.get('location'), base).searchParams.get('created');
    assert.ok(imageId);
    evidence.records.push(imageId);
    await save();
    const post = await one(guest, 'home', imageId);
    assert.equal(post.image.src, `/api/posts/${imageId}/image`);
    assert.equal(post.image.width, 48);
    assert.equal(post.image.height, 32);
    const download = await fetch(base + post.image.src);
    assert.equal(download.status, 200);
    assert.equal(download.headers.get('content-type'), 'image/webp');
    assert.ok(download.headers.get('cache-control')?.includes('no-store'));
    const persisted = Buffer.from(await download.arrayBuffer());
    const expected = await sharp(bytes).rotate().webp({ quality: 82 }).toBuffer();
    const hash = value => createHash('sha256').update(value).digest('hex');
    assert.equal(hash(persisted), hash(expected), 'Downloaded bytes must match sanitized uploaded content');
    assert.equal((await sharp(persisted).metadata()).format, 'webp');
  });
} catch (error) {
  console.error(`FAIL: ${error.message}`);
  process.exitCode = 1;
} finally {
  let remaining = 0;
  for (const id of evidence.records) {
    try {
      if (!clients.student) throw Error('Student session unavailable for exact-ID cleanup');
      const post = await one(clients.student, 'mine', id);
      if (post && !post.withdrawn) await rpc(clients.student, 'campusfix_withdraw', { p_id: id, p_version: post.version });
      assert.equal(await one(guest, 'home', id), undefined);
    } catch { remaining++; }
  }
  if (imageId) {
    const response = await fetch(`${base}/api/posts/${imageId}/image`);
    if (response.status !== 404) remaining++;
    else console.log('PASS: withdrawn synthetic image is no longer served');
  }
  evidence.cleanup = { exactReportCount: evidence.records.length, incomplete: remaining };
  evidence.finishedAt = new Date().toISOString();
  await save();
  if (remaining) { console.error('FAIL: exact-ID cleanup requires attention'); process.exitCode = 1; }
  console.log(`Synthetic reports checked for withdrawal: ${evidence.records.length}; incomplete: ${remaining}. Four fictional accounts retained; credentials stay in ignored local handoff.`);
}
