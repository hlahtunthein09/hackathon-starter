import { readFile, writeFile, copyFile, realpath, open, unlink } from 'node:fs/promises';
import { constants } from 'node:fs';
import { resolve, relative, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { createClient } from '@supabase/supabase-js';
import { demoContent } from './demo-content.mjs';

const projectRef = 'hzjxeltklxfbgdlkspqz';
const account = 'hlahtuntheinbatman12@gmail.com';
const cli = 'C:/Users/User/scoop/shims/supabase.exe';
const manifestFile = 'docs/demo-content-refinement-manifest.json';
const ledgerFile = '.env.campusfix-refinement-ledger.json';
const beforeFile = '.env.campusfix-refinement-before.json';
const replacements = [
  { index: 3, id: '6772cfbf-3f31-4eff-995f-7b91e62205b1', old: 'projector', next: 'final-demo-projector' },
  { index: 4, id: '772e9bbd-1b15-4d16-a8c7-5b047fd5a942', old: 'aircon', next: 'final-demo-aircon' },
];
export const assetDefinitions = [
  { id: 'final-demo-projector', source: 'sample_profiles_and_issue_images/projector_malfunction_report_by_female_student_for_university.jpg', path: '/images/demo-final-projector.jpg', alt: 'Illustrative demo photo of a classroom projector displaying a broad purple band across the screen' },
  { id: 'final-demo-aircon', source: 'sample_profiles_and_issue_images/aircon_leakage_report_by_male_student_from_domitory.jpg', path: '/images/demo-final-aircon.jpg', alt: 'Illustrative demo photo of water dripping from a wall-mounted air conditioner beside a window' },
  { id: 'final-demo-litter', source: 'sample_profiles_and_issue_images/reckless_smoking_issue_report_by_staff.jpg', path: '/images/demo-final-cigarette-litter.jpg', alt: 'Illustrative demo photo of cigarette butts on the ground beneath a no-smoking sign beside a walkway' },
];
const newReport = {
  type: 'issue', category: 'uni-facilities', location: 'demo-campus', priority: 'medium',
  anonymous: false, confidential: false,
  title: 'Cigarette litter near a campus walkway',
  body: 'Fictional report for the controlled CampusFix demonstration. Cigarette butts have accumulated near a shared campus walkway. Could the responsible team clean the area and remind campus users to keep shared spaces clean?',
};
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const hash = value => createHash('sha256').update(value).digest('hex');
const quote = value => "'" + String(value).replaceAll("'", "''") + "'";
const json = value => `${quote(JSON.stringify(value))}::jsonb`;
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const same = (first, second) => { try { assert.deepEqual(first, second); return true; } catch { return false; } };

export function parseOptions(args) {
  ensure(args.every(arg => ['--apply', '--local-only'].includes(arg) || /^--approved-manifest=[a-f0-9]{64}$/.test(arg)), 'Unknown or malformed argument');
  const apply = args.includes('--apply');
  const approval = args.find(arg => arg.startsWith('--approved-manifest='))?.split('=')[1];
  ensure(!apply || (approval && !args.includes('--local-only')), 'Apply requires an approved manifest digest and remote verification; obtain PO authorization separately');
  return { apply, approval, localOnly: args.includes('--local-only') };
}

export function verifyTarget({ ref, url, email = account, linked = true, name = 'hackathon' }) {
  ensure(ref === projectRef && url === `https://${projectRef}.supabase.co` && email === account && linked === true && name === 'hackathon', 'Unexpected project URL, reference, operator identity or linked project');
}

export async function inspectAsset(asset) {
  const root = await realpath('public/images');
  const source = await realpath(resolve(root, asset.source));
  const inside = relative(root, source);
  ensure(inside && !inside.startsWith('..') && !isAbsolute(inside), 'Asset escapes public/images');
  ensure(/^\/images\/demo-final-[a-z-]+\.jpg$/.test(asset.path), 'Unexpected destination asset URL');
  const bytes = await readFile(source);
  const decoder = sharp(bytes, { failOn: 'warning', limitInputPixels: 25_000_000 });
  const metadata = await decoder.metadata();
  const { info } = await decoder.raw().toBuffer({ resolveWithObject: true });
  ensure(metadata.format === 'jpeg' && (metadata.pages ?? 1) === 1 && (!metadata.orientation || metadata.orientation === 1), 'Expected an unrotated still JPEG');
  ensure(info.width === metadata.width && info.height === metadata.height, 'Decoded dimensions disagree');
  return { ...asset, width: info.width, height: info.height, aspectRatio: info.width / info.height, format: metadata.format, sha256: hash(bytes), bytes: bytes.length };
}

async function prepareAsset(asset) {
  const result = await inspectAsset(asset);
  const destination = resolve('public', '.' + asset.path);
  try { await copyFile(resolve('public/images', asset.source), destination, constants.COPYFILE_EXCL); }
  catch (error) { if (error.code !== 'EEXIST') throw new Error('Local asset copy failed'); }
  ensure(hash(await readFile(destination)) === result.sha256, 'Destination asset conflicts; no file overwritten');
  ensure(hash(await readFile(resolve('public/images', asset.source))) === result.sha256, 'Source asset changed during preparation');
  return result;
}

function runCli(args) {
  try { return execFileSync(cli, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024, timeout: 60_000 }); }
  catch { throw new Error('Supabase CLI operation failed; no login/logout/relink or automatic mutation retry performed'); }
}

function parseCli(output) {
  const begin = output.indexOf('{');
  return JSON.parse(output.slice(begin, output.lastIndexOf('}') + 1));
}

export async function query(sql, apply = false, execute = runCli) {
  const file = `.env.campusfix-refinement-query-${randomUUID()}.sql`;
  await writeFile(file, sql, { flag: 'wx', mode: 0o600 });
  try {
    const result = parseCli(execute(['db', 'query', `--remote=${projectRef}`, '--file', file, ...(apply ? ['--yes'] : ['--read-only'])]));
    ensure(Array.isArray(result.rows), 'Unexpected database response');
    return result.rows;
  } finally { await unlink(file); }
}

async function readOptional(file) {
  try { return JSON.parse(await readFile(file, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return null; throw new Error('Invalid private handoff or ledger'); }
}

export function creationDecision(ledger, candidates) {
  ensure(candidates.length <= 1, 'Ambiguous duplicate report candidates; stop for reconciliation');
  if (!ledger) { ensure(candidates.length === 0, 'Untracked matching report exists; do not create or adopt it'); return 'create'; }
  ensure(ledger.state === 'created' && candidates.length === 1 && candidates[0].id === ledger.id, 'Uncertain previous create; inspect manually before any retry (no second create permitted)');
  return 'reuse';
}

function snapshotSql(saved, staffId) {
  const ids = saved.posts.map(post => `${quote(post.id)}::uuid`).join(',');
  const aggregate = (table, predicate) => `(select coalesce(jsonb_agg(to_jsonb(record) order by to_jsonb(record)::text),'[]'::jsonb) from campusfix.${table} record where ${predicate})`;
  return `select jsonb_build_object(
    'posts',${aggregate('posts', `id in (${ids})`)},
    'assets',${aggregate('demo_assets', 'true')},
    ${['supports', 'issue_events', 'moderation_events', 'post_edits', 'flags', 'post_images'].map(table => `${quote(table)},${aggregate(table, `post_id in (${ids})`)}`).join(',')},
    'staff',${aggregate('members', `user_id=${quote(staffId)}::uuid`)},
    'category',${aggregate('categories', "id='uni-facilities'")},
    'location',${aggregate('locations', "id='demo-campus'")},
    'candidates',${aggregate('posts', `owner_id=${quote(staffId)}::uuid and title=${quote(newReport.title)}`)},
    'publicCount',(select count(*) from campusfix.posts where visibility='public' and moderation='published' and withdrawn_at is null)
  ) as snapshot`;
}

function validateSnapshot(snapshot, saved, handoff, assets, ledger) {
  ensure(snapshot.posts.length === 16, 'Expected all sixteen curated records');
  for (const entry of saved.posts) {
    const actual = snapshot.posts.find(post => post.id === entry.id);
    const expected = demoContent[entry.index];
    ensure(actual && actual.owner_id === handoff.actors[entry.actor].id && actual.author_role === handoff.actors[entry.actor].role && actual.title === expected.title && actual.body === expected.body && actual.type === (expected.type ?? 'issue') && actual.anonymous === (expected.anonymous ?? false) && actual.visibility === 'public' && actual.moderation === 'published' && actual.withdrawn_at === null, 'Curated record identity/content mismatch');
    ensure(actual.category_id === (expected.type ? null : expected.category) && actual.location_id === (expected.location || null) && actual.status === (expected.state ?? null), 'Curated routing/status mismatch');
    const replacement = replacements.find(item => item.id === actual.id);
    ensure(replacement ? [replacement.old, replacement.next].includes(actual.demo_image_id) : actual.demo_image_id === (expected.image ?? null), 'Unexpected existing image association');
    if (replacement) ensure(snapshot.assets.some(asset => asset.id === actual.demo_image_id), 'Current asset metadata missing');
  }
  ensure(snapshot.staff.length === 1 && snapshot.staff[0].role === 'staff' && snapshot.staff[0].approved, 'Existing trusted Staff account required');
  ensure(snapshot.category.length === 1 && snapshot.category[0].group_name === 'University' && snapshot.category[0].service === 'facilities' && snapshot.location.length === 1 && snapshot.location[0].group_name === 'University', 'Taxonomy mismatch');
  for (const asset of assets) {
    const existing = snapshot.assets.find(item => item.id === asset.id || item.path === asset.path);
    if (existing) ensure(same(existing, assetRow(asset)), 'Conflicting asset metadata');
  }
  const decision = creationDecision(ledger, snapshot.candidates);
  if (decision === 'reuse') validateNewPost(snapshot.candidates[0], handoff.actors.staff.id);
  ensure(snapshot.publicCount === (decision === 'reuse' ? 17 : 16), 'Unexpected public starting count; inspect unrelated changes');
  return decision;
}

function validateNewPost(post, staffId) {
  ensure(post.owner_id === staffId && post.author_role === 'staff' && post.title === newReport.title && post.body === newReport.body && post.category_id === newReport.category && post.location_id === newReport.location && post.priority === 'medium' && post.type === 'issue' && post.status === 'open' && post.visibility === 'public' && post.moderation === 'published' && !post.anonymous && post.withdrawn_at === null && post.version === 0 && [null, 'final-demo-litter'].includes(post.demo_image_id), 'New report state conflicts with approved batch');
}

function assetRow(asset) { return { id: asset.id, path: asset.path, width: asset.width, height: asset.height, alt: asset.alt }; }

export function assertPreserved(before, after) {
  const normalize = snapshot => ({
    ...snapshot,
    posts: snapshot.posts.map(post => ({ ...post, demo_image_id: replacements.find(item => item.id === post.id)?.old ?? post.demo_image_id })),
    assets: snapshot.assets.filter(asset => !assetDefinitions.some(item => item.id === asset.id)),
    candidates: [], publicCount: 0,
  });
  ensure(same(normalize(before), normalize(after)), 'Preservation comparison failed; do not retry mutations');
  for (const item of replacements) {
    const post = after.posts.find(post => post.id === item.id);
    if (post) ensure([item.old, item.next].includes(post.demo_image_id), 'Unexpected replacement association');
  }
}

export function buildAssociationSql({ snapshot, assets, newPostId, snapshotQuery }) {
  ensure(uuidPattern.test(newPostId), 'Invalid new post ID');
  return `begin;
set transaction isolation level serializable;
do $refinement$ begin
if (${snapshotQuery}) is distinct from ${json(snapshot)} then raise exception 'Before-state changed; no association updates'; end if;
end $refinement$;
${assets.map(asset => `insert into campusfix.demo_assets(id,path,width,height,alt) values (${quote(asset.id)},${quote(asset.path)},${asset.width},${asset.height},${quote(asset.alt)}) on conflict(id) do nothing;`).join('\n')}
${[...replacements, { id: newPostId, next: 'final-demo-litter' }].map(item => `update campusfix.posts set demo_image_id=${quote(item.next)} where id=${quote(item.id)}::uuid and demo_image_id is distinct from ${quote(item.next)};`).join('\n')}
commit;
select true as associations_applied;`;
}

async function main(args) {
  const options = parseOptions(args);
  verifyTarget({ ref: projectRef, url: process.env.NEXT_PUBLIC_SUPABASE_URL });
  const assets = await Promise.all(assetDefinitions.map(prepareAsset));
  const saved = await readOptional('.env.campusfix-community.json');
  const handoff = await readOptional('.env.campusfix-demo.json');
  ensure(saved?.projectRef === projectRef && handoff?.projectRef === projectRef && saved.posts?.length === 16 && new Set(saved.posts.map(post => post.id)).size === 16 && new Set(saved.posts.map(post => post.index)).size === 16, 'Unexpected curated handoff');
  for (const entry of saved.posts) ensure(uuidPattern.test(entry.id) && demoContent[entry.index]?.actor === entry.actor && uuidPattern.test(handoff.actors[entry.actor]?.id), 'Invalid curated handoff record');
  for (const item of replacements) ensure(saved.posts.some(entry => entry.index === item.index && entry.id === item.id), 'Replacement ID mismatch');
  const staff = handoff.actors.staff;
  ensure(staff?.role === 'staff' && uuidPattern.test(staff.id), 'Missing trusted Staff handoff');
  const ledger = await readOptional(ledgerFile);
  if (ledger) ensure(ledger.projectRef === projectRef, 'Wrong ledger target');
  const snapshotQuery = snapshotSql(saved, staff.id);
  let snapshot;
  let remoteError;
  if (!options.localOnly) {
    try {
      const identity = parseCli(runCli(['whoami', '--output-format', 'json']));
      ensure(identity.email === account, 'CLI identity mismatch; remote operations stopped');
      const projects = JSON.parse(runCli(['projects', 'list', '--output', 'json']));
      const target = projects.find(project => project.ref === projectRef);
      verifyTarget({ ref: target?.ref, url: process.env.NEXT_PUBLIC_SUPABASE_URL, email: identity.email, linked: target?.linked, name: target?.name });
      snapshot = (await query(snapshotQuery))[0]?.snapshot;
      ensure(snapshot, 'Snapshot missing');
      validateSnapshot(snapshot, saved, handoff, assets, ledger);
    } catch (error) { remoteError = error.message; }
  }
  const manifest = {
    status: snapshot && !remoteError ? 'READY_FOR_REMOTE_APPROVAL' : 'BLOCKED',
    project: { name: 'hackathon', ref: projectRef, account },
    remoteInspection: remoteError ? 'BLOCKED' : snapshot ? 'PASS' : 'NOT_RUN',
    unresolvedPrerequisites: remoteError ? [remoteError] : options.localOnly ? ['Remote inspection not run'] : [],
    assets,
    replacements: replacements.map(item => ({ postId: item.id, title: demoContent[item.index].title, current: snapshot?.posts.find(post => post.id === item.id)?.demo_image_id ?? 'NOT_RUN', currentAsset: snapshot?.assets.find(asset => asset.id === snapshot.posts.find(post => post.id === item.id)?.demo_image_id) ?? null, proposed: item.next, changedField: 'demo_image_id' })),
    newReport: { actor: 'existing approved Staff demo account', existingId: ledger?.id ?? null, input: newReport, image: 'final-demo-litter', expectedStatus: 'open', expectedStars: 0, expectedResponses: 0 },
    unchanged: 'All sixteen curated rows except the two exact demo_image_id fields; existing asset rows, authors, roles, anonymity, content, routing, priorities, statuses, timestamps, supports, flags, responses, moderation, versions and image-upload rows',
    databaseOperations: ['Insert up to three new demo_assets rows (never overwrite existing assets)', 'Normal campusfix_create RPC through existing Staff sign-in, once, with durable uncertain-result retry barrier', 'One guarded serializable transaction for catalog additions and three exact-ID demo_image_id associations', 'Read-only before/after preservation and public feed/detail verification'],
    expectedPublicCount: 17,
    snapshotHash: snapshot ? hash(JSON.stringify(snapshot)) : null,
    localValidation: 'PASS: full JPEG decode, intrinsic dimensions, confined file paths, matching source/destination SHA-256; no original overwritten',
    publication: 'Local assets only; not deployed',
  };
  const digest = hash(JSON.stringify(manifest));
  if (!options.apply) {
    await writeFile(manifestFile, JSON.stringify({ ...manifest, digest }, null, 2) + '\n');
    console.log(JSON.stringify({ ...manifest, digest }, null, 2));
    if (manifest.status === 'BLOCKED') process.exitCode = 1;
    return;
  }
  ensure(manifest.status === 'READY_FOR_REMOTE_APPROVAL' && options.approval === digest, 'Reviewed manifest changed or remote prerequisites failed; apply refused');
  const lockPath = '.env.campusfix-refinement.lock';
  const lock = await open(lockPath, 'wx', 0o600);
  try {
    const baseline = await readOptional(beforeFile);
    if (baseline) { ensure(baseline.projectRef === projectRef, 'Wrong baseline target'); assertPreserved(baseline.snapshot, snapshot); }
    else await writeFile(beforeFile, JSON.stringify({ projectRef, snapshot }), { flag: 'wx', mode: 0o600 });
    let newPostId = ledger?.id;
    if (creationDecision(ledger, snapshot.candidates) === 'create') {
      const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
      const login = await client.auth.signInWithPassword({ email: staff.email, password: staff.password });
      ensure(!login.error && login.data.user?.id === staff.id, 'Staff sign-in failed or identity mismatch; no create attempted');
      const fresh = (await query(snapshotQuery))[0].snapshot;
      ensure(same(fresh, snapshot), 'Before-state changed during sign-in; no create attempted');
      await writeFile(ledgerFile, JSON.stringify({ projectRef, state: 'attempted', startedAt: new Date().toISOString(), manifestDigest: digest }), { flag: 'wx', mode: 0o600 });
      const created = await client.rpc('campusfix_create', { p_input: newReport });
      ensure(!created.error && uuidPattern.test(created.data), 'Create result uncertain; ledger blocks retries. Reconcile read-only before proceeding');
      newPostId = created.data;
      await writeFile(ledgerFile, JSON.stringify({ projectRef, state: 'created', id: newPostId, manifestDigest: digest }), { mode: 0o600 });
    }
    const beforeAssociations = (await query(snapshotQuery))[0].snapshot;
    assertPreserved(snapshot, beforeAssociations);
    validateSnapshot(beforeAssociations, saved, handoff, assets, { state: 'created', id: newPostId });
    await query(buildAssociationSql({ snapshot: beforeAssociations, assets, newPostId, snapshotQuery }), true);
    const after = (await query(snapshotQuery))[0].snapshot;
    assertPreserved((baseline?.snapshot ?? snapshot), after);
    validateSnapshot(after, saved, handoff, assets, { state: 'created', id: newPostId });
    for (const item of replacements) ensure(after.posts.find(post => post.id === item.id).demo_image_id === item.next, 'Replacement association verification failed');
    ensure(after.candidates[0].demo_image_id === 'final-demo-litter', 'New report image verification failed');
    for (const asset of assets) ensure(same(after.assets.find(item => item.id === asset.id), assetRow(asset)), 'Asset verification failed');
    const activity = await query(`select ${['supports', 'issue_events', 'moderation_events', 'post_edits', 'flags', 'post_images'].map(table => `(select count(*) from campusfix.${table} where post_id=${quote(newPostId)}::uuid) as ${table}`).join(',')}`);
    ensure(Object.values(activity[0]).every(count => count === 0), 'Unexpected new-report activity; no corrective mutations attempted');
    await writeFile('.env.campusfix-refinement-after.json', JSON.stringify({ projectRef, snapshot: after }), { mode: 0o600 });
    console.log(JSON.stringify({ status: 'READY_FOR_REVIEW', newPostId, preservation: 'PASS', publicCount: after.publicCount, applicationRendering: 'NOT_RUN', deployment: 'NOT_RUN' }, null, 2));
  } finally { await lock.close(); await unlink(lockPath); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => { console.error(`BLOCKED/PARTIAL: ${error.message}. No automatic hosted retry or corrective mutation.`); process.exitCode = 1; });
}
