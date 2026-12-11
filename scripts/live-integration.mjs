// Opt-in hosted tests. Creates fictional records using ordinary user sessions only.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';

const ref = 'hzjxeltklxfbgdlkspqz';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!process.argv.includes('--authorized') || !url || new URL(url).hostname !== `${ref}.supabase.co`) throw new Error('Authorized expected target required');
const actors = JSON.parse(await readFile('.env.campusfix-demo.json', 'utf8'));
assert.equal(actors.projectRef, ref);
const clients = {};
const createdRecords = new Map();
const evidence = { projectRef: ref, startedAt: new Date().toISOString(), checks: [], records: {} };
const client = () => createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const guest = client();
async function ok(c, fn, args = {}) {
  const { data, error } = await c.rpc(fn, args);
  if (error) throw new Error(`${fn} failed (${error.code}): ${error.message}`);
  if(fn==='campusfix_create'&&typeof data==='string')createdRecords.set(data,c);
  return data;
}
async function denied(c, fn, args = {}) {
  const { error } = await c.rpc(fn, args);
  assert.ok(error, `${fn} must be denied`);
  assert.notEqual(error.code, 'PGRST202', 'Missing RPC is not proof of authorization denial');
}
async function check(name, fn) {
  try { await fn(); evidence.checks.push({ name, status: 'PASS' }); console.log(`PASS: ${name}`); }
  catch (error) { evidence.checks.push({ name, status: 'FAIL', error: error.message }); throw error; }
  finally { await writeFile('.env.campusfix-live-evidence.json', JSON.stringify(evidence, null, 2), { mode: 0o600 }); }
}
const feed = (c, mode, id) => ok(c, 'campusfix_feed', { p_mode: mode, ...(id ? { p_id: id } : {}) });
const issueInput = { type: 'issue', category: 'dorm-electrical', location: 'demo-dorm-a', title: 'Synthetic demo: shared lounge fan', body: 'Fictional demo issue: the shared lounge fan does not start.', anonymous: true, confidential: false };
let issue, confidential, academic, announcement;
try {
  await check('Seven real password sessions, verified identity and restored session', async () => {
    for (const [name, actor] of Object.entries(actors.actors)) {
      const c = client();
      const login = await c.auth.signInWithPassword({ email: actor.email, password: actor.password });
      assert.equal(login.error, null, `${name} login`);
      const restored = client();
      const set = await restored.auth.setSession({ access_token: login.data.session.access_token, refresh_token: login.data.session.refresh_token });
      assert.equal(set.error, null);
      const verified = await restored.auth.getUser();
      assert.equal(verified.data.user?.id, actor.id);
      const viewer = await ok(restored, 'campusfix_viewer');
      assert.equal(viewer.role, actor.role);
      assert.equal(viewer.approved, true);
      clients[name] = restored;
    }
  });
  const { studentA: a, studentB: b, staff, unmatched, office, teacher, moderator } = clients;
  await check('Role metadata cannot elevate trusted membership', async () => {
    const result = await a.auth.updateUser({ data: { role: 'office', approved: true, moderator: true } });
    assert.equal(result.error, null);
    const viewer = await ok(a, 'campusfix_viewer');
    assert.equal(viewer.role, 'student'); assert.equal(viewer.reviewer, false);
    await denied(a, 'campusfix_create', { p_input: { type: 'announcement', category: 'administrative', audience: 'all', title: 'Synthetic spoof attempt', body: 'Fictional unauthorized announcement attempt.' } });
  });
  await check('Anonymous issue persists with actor/role derived from session', async () => {
    issue = await ok(a, 'campusfix_create', { p_input: { ...issueInput, owner_id: actors.actors.studentB.id, author_role: 'office' } });
    evidence.records.issue = issue;
    assert.equal((await feed(a, 'mine', issue)).length, 1);
    assert.equal((await feed(b, 'mine', issue)).length, 0);
    const post = (await feed(guest, 'home', issue))[0];
    assert.equal(post.authorLabel, 'Anonymous student'); assert.equal(post.role, 'student'); assert.equal(post.status, 'open');
    const serialized = JSON.stringify(post);
    for (const actor of Object.values(actors.actors)) { assert.ok(!serialized.includes(actor.id)); assert.ok(!serialized.includes(actor.email)); }
    for (const forbidden of ['owner_id','user_id','actor_id','profile_id','email','flagReasons']) assert.ok(!serialized.includes(`"${forbidden}"`));
  });
  await check('Guest writes/private feeds and direct raw table/role access denied', async () => {
    await denied(guest, 'campusfix_create', { p_input: issueInput });
    await denied(guest, 'campusfix_support', { p_id: issue, p_supported: true });
    await denied(guest, 'campusfix_feed', { p_mode: 'mine' });
    for (const table of ['posts','members','supports','flags','service_assignments','review_assignments','issue_events','moderation_events']) {
      const response = await fetch(`${url}/rest/v1/${table}?select=*`, { headers: { apikey: key, 'Accept-Profile': 'campusfix' } });
      assert.ok(response.status >= 400, `guest raw ${table}`);
      assert.equal((await response.json()).code, 'PGRST106', 'Private schema must not be API-exposed');
      const session = (await a.auth.getSession()).data.session;
      const authResponse = await fetch(`${url}/rest/v1/${table}?select=*`, { headers: { apikey: key, Authorization: `Bearer ${session.access_token}`, 'Accept-Profile': 'campusfix' } });
      assert.ok(authResponse.status >= 400, `member raw ${table}`);
    }
    const session = (await a.auth.getSession()).data.session;
    const patch = await fetch(`${url}/rest/v1/members?user_id=eq.${actors.actors.studentA.id}`, { method: 'PATCH', headers: { apikey: key, Authorization: `Bearer ${session.access_token}`, 'Content-Profile': 'campusfix', 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'office', approved: true }) });
    assert.ok(patch.status >= 400);
  });
  await check('DB rejects invalid taxonomy, mismatched location and blank content', async () => {
    for (const change of [{ category: 'invalid' }, { location: 'demo-learning' }, { title: '  ' }, { body: 'short' }]) await denied(a, 'campusfix_create', { p_input: { ...issueInput, ...change } });
  });
  await check('Concurrent repeated Stars count once; unsupport and support persist', async () => {
    await Promise.all(Array.from({ length: 12 }, () => ok(b, 'campusfix_support', { p_id: issue, p_supported: true })));
    assert.equal((await feed(guest, 'home', issue))[0].starCount, 1);
    assert.equal((await feed(b, 'home', issue))[0].viewerHasStar, true);
    await ok(b, 'campusfix_support', { p_id: issue, p_supported: false });
    assert.equal((await feed(guest, 'home', issue))[0].starCount, 0);
    await ok(b, 'campusfix_support', { p_id: issue, p_supported: true });
  });
  await check('Service plus building routes correctly; unmatched staff cannot respond', async () => {
    assert.equal((await feed(staff, 'relevant', issue)).length, 1);
    assert.equal((await feed(unmatched, 'relevant', issue)).length, 0);
    assert.equal((await feed(unmatched, 'home', issue)).length, 1);
    await denied(unmatched, 'campusfix_transition', { p_id: issue, p_expected: 'open', p_next: 'in_progress', p_response: 'Synthetic unauthorized response.' });
    await denied(b, 'campusfix_transition', { p_id: issue, p_expected: 'open', p_next: 'resolved' });
  });
  await check('Staff acknowledgement, stale rejection, owner resolution and reopening persist', async () => {
    await ok(staff, 'campusfix_transition', { p_id: issue, p_expected: 'open', p_next: 'in_progress', p_response: 'Synthetic maintenance: acknowledged for inspection.' });
    let post = (await feed(guest, 'home', issue))[0];
    assert.equal(post.status, 'in_progress'); assert.equal(post.response.role, 'staff');
    await denied(staff, 'campusfix_transition', { p_id: issue, p_expected: 'open', p_next: 'in_progress', p_response: 'Synthetic stale update.' });
    await denied(staff, 'campusfix_transition', { p_id: issue, p_expected: 'in_progress', p_next: 'resolved' });
    await ok(a, 'campusfix_transition', { p_id: issue, p_expected: 'in_progress', p_next: 'resolved' });
    assert.equal((await feed(guest, 'home', issue))[0].status, 'resolved');
    await ok(a, 'campusfix_transition', { p_id: issue, p_expected: 'resolved', p_next: 'open' });
    assert.equal((await feed(guest, 'home', issue))[0].status, 'open');
    const concurrent = await Promise.all(Array.from({length:2},()=>a.rpc('campusfix_transition',{p_id:issue,p_expected:'open',p_next:'resolved'})));
    assert.equal(concurrent.filter(r=>!r.error).length,1,'Exactly one concurrent resolution should succeed');
    assert.equal(concurrent.filter(r=>r.error?.code==='40001').length,1,'Other concurrent resolution must be stale');
    assert.equal((await feed(guest,'home',issue))[0].status,'resolved');
  });
  await check('Trusted targeted announcements discovered by intended audience', async () => {
    announcement = await ok(office, 'campusfix_create', { p_input: { type: 'announcement', category: 'administrative', audience: 'student', title: 'Synthetic student office notice', body: 'Fictional demo: student services information session.' } });
    evidence.records.announcement = announcement;
    assert.equal((await feed(a, 'relevant', announcement)).length, 1);
    assert.equal((await feed(teacher, 'relevant', announcement)).length, 0);
    assert.equal((await feed(guest, 'home', announcement)).length, 1);
    await denied(b, 'campusfix_support', { p_id: announcement, p_supported: true });
    await denied(teacher, 'campusfix_create', { p_input: { type: 'announcement', category: 'administrative', audience: 'all', title: 'Synthetic forbidden category', body: 'Fictional wrong publisher category.' } });
    for (const [c, category] of [[teacher,'academic'],[staff,'service']]) await ok(c, 'campusfix_create', { p_input: { type: 'announcement', category, audience: 'all', title: `Synthetic ${category} notice`, body: 'Fictional demo announcement from trusted publisher.' } });
  });
  await check('Confidential academic access limited to owner and independent reviewer', async () => {
    confidential = await ok(a, 'campusfix_create', { p_input: { ...issueInput, category: 'uni-academic', location: '', confidential: true, title: 'Synthetic confidential academic feedback' } });
    evidence.records.confidential = confidential;
    assert.equal((await feed(a, 'mine', confidential)).length, 1);
    assert.equal((await feed(moderator, 'review', confidential)).length, 1);
    for (const c of [guest,b,teacher,staff,unmatched,office]) {
      assert.equal((await feed(c, 'home', confidential)).length, 0);
      if (c !== guest) { assert.equal((await feed(c, 'mine', confidential)).length, 0); assert.equal(await ok(c,'campusfix_private_notes',{ p_id: confidential }),null); assert.equal((await feed(c,'review',confidential)).length,0); }
    }
    await denied(b,'campusfix_support',{p_id:confidential,p_supported:true});
    await denied(b,'campusfix_flag',{p_id:confidential,p_reason:'unrelated'});
    await denied(staff,'campusfix_transition',{p_id:confidential,p_expected:'open',p_next:'in_progress',p_response:'Synthetic unauthorized response.'});
    await denied(moderator,'campusfix_moderate',{p_id:confidential,p_version:0,p_action:'publish',p_reason:'Synthetic denied publication.'});
    await ok(moderator,'campusfix_moderate',{p_id:confidential,p_version:0,p_action:'keep',p_reason:'Synthetic confidential feedback reviewed; retained privately.'});
    assert.equal((await feed(guest,'home',confidential)).length,0);
    const note = await ok(a,'campusfix_private_notes',{p_id:confidential}); assert.equal(note.lastDecision.action,'keep'); assert.deepEqual(note.flagReasons,[]);
  });
  await check('Public-intent academic feedback requires independent approval', async () => {
    academic = await ok(a,'campusfix_create',{p_input:{...issueInput,category:'uni-academic',location:'',title:'Synthetic constructive academic feedback'}});
    evidence.records.academic = academic;
    assert.equal((await feed(guest,'home',academic)).length,0);
    await denied(a,'campusfix_moderate',{p_id:academic,p_version:0,p_action:'publish',p_reason:'Synthetic self-review denied.'});
    await ok(moderator,'campusfix_moderate',{p_id:academic,p_version:0,p_action:'publish',p_reason:'Synthetic feedback is constructive and contains no personal allegations.'});
    assert.equal((await feed(guest,'home',academic)).length,1);
  });
  await check('Flag/keep/reflag/hide lifecycle; no automatic hide; ordinary moderation denied', async () => {
    const flagged = await ok(a,'campusfix_create',{p_input:{...issueInput,title:'Synthetic separate moderation fixture',anonymous:false}});
    evidence.records.flagged = flagged;
    assert.equal((await feed(guest,'home',flagged))[0].authorLabel,actors.actors.studentA.displayName);
    await ok(b,'campusfix_flag',{p_id:flagged,p_reason:'wrong_category'});
    await ok(b,'campusfix_flag',{p_id:flagged,p_reason:'wrong_category'});
    assert.equal((await feed(guest,'home',flagged)).length,1);
    assert.equal((await feed(moderator,'review',flagged)).length,1);
    await denied(b,'campusfix_moderate',{p_id:flagged,p_version:0,p_action:'hide',p_reason:'Synthetic unauthorized action.'});
    await ok(moderator,'campusfix_moderate',{p_id:flagged,p_version:0,p_action:'keep',p_reason:'Synthetic review: keep public.'});
    assert.equal((await feed(moderator,'review')).some(p=>p.id===flagged),false);
    await ok(b,'campusfix_flag',{p_id:flagged,p_reason:'private_info'});
    assert.equal((await feed(moderator,'review')).some(p=>p.id===flagged),true);
    const notes = await ok(moderator,'campusfix_private_notes',{p_id:flagged}); assert.deepEqual(notes.flagReasons,['private_info']);
    await ok(moderator,'campusfix_moderate',{p_id:flagged,p_version:0,p_action:'hide',p_reason:'Synthetic moderation visibility test.'});
    for (const c of [guest,b,staff]) assert.equal((await feed(c,'home',flagged)).length,0);
    assert.equal((await feed(a,'mine',flagged))[0].moderation,'hidden');
    await denied(b,'campusfix_support',{p_id:flagged,p_supported:true});
  });
  await check('SSR auth cookies survive HTTP reload; private details stay inaccessible', async () => {
    const jar = new Map();
    const ssr = createServerClient(url,key,{cookies:{getAll:()=>Array.from(jar,([name,value])=>({name,value})),setAll:values=>{for(const {name,value} of values)jar.set(name,value);}}});
    const login = await ssr.auth.signInWithPassword({email:actors.actors.studentA.email,password:actors.actors.studentA.password});
    assert.equal(login.error,null);
    const cookie = Array.from(jar,([name,value])=>`${name}=${value}`).join('; ');
    const base = process.env.CAMPUSFIX_BASE_URL ?? 'http://localhost:3000';
    for (let i=0;i<2;i++) { const r=await fetch(`${base}/my-posts`,{headers:{cookie}});assert.equal(r.status,200);const html=await r.text();assert.ok(html.includes('Synthetic confidential academic feedback'));assert.ok(html.includes('My Posts')); }
    const anonymousDetail = await fetch(`${base}/posts/${confidential}`),privateHtml=await anonymousDetail.text();assert.ok(anonymousDetail.status===404||(anonymousDetail.status===200&&privateHtml.includes('NEXT_HTTP_ERROR_FALLBACK;404')));assert.ok(!privateHtml.includes('Synthetic confidential academic feedback'),'No confidential payload in streamed not-found response');
    const publicFeed = await fetch(base); assert.equal(publicFeed.status,200);const html=await publicFeed.text();assert.ok(!html.includes('Synthetic confidential academic feedback'));assert.ok(html.includes('Synthetic student office notice'));
    const persisted = await fetch(`${base}/posts/${issue}`);assert.equal(persisted.status,200);const issueHtml=await persisted.text();assert.ok(issueHtml.includes('resolved'));assert.ok(issueHtml.includes('Synthetic maintenance: acknowledged for inspection.'));
    const logout=await ssr.auth.signOut();assert.equal(logout.error,null);
  });
  evidence.finishedAt = new Date().toISOString();
  await writeFile('.env.campusfix-live-evidence.json',JSON.stringify(evidence,null,2),{mode:0o600});
  console.log(`PASS: ${evidence.checks.length} live integration groups. Credentials and detailed evidence remain ignored locally.`);
} catch(error) {
  console.error(`FAIL: ${error.message}`); process.exitCode=1;
} finally {
  let withdrawn=0;
  for(const [id,c]of createdRecords){const result=await c.rpc('campusfix_feed',{p_mode:'mine',p_id:id});const p=result.data?.[0];if(result.error||!p){process.exitCode=1;continue;}if(!p.withdrawn){const r=await c.rpc('campusfix_withdraw',{p_id:id,p_version:p.version});if(r.error)process.exitCode=1;else withdrawn++;}}
  evidence.cleanup={exactCreatedIds:[...createdRecords.keys()],withdrawn};await writeFile('.env.campusfix-live-evidence.json',JSON.stringify(evidence,null,2),{mode:0o600});console.log('Exact newly created Pass01 regression records soft-withdrawn; curated content preserved.');
}
