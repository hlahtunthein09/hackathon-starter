// Explicit operator-only command. Never imported by the application.
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { withProvisioningSchema } from './provision-preflight.mjs';

const ref = 'hzjxeltklxfbgdlkspqz';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!url || new URL(url).hostname !== `${ref}.supabase.co`) throw new Error('Wrong application target');
if (!process.argv.includes('--authorized')) throw new Error('Explicit operator authorization required');
const cli = 'C:/Users/User/scoop/shims/supabase.exe';
function run(args) {
  try { return execFileSync(cli, args, { encoding: 'utf8', stdio: ['ignore','pipe','pipe'] }); }
  catch { throw new Error(`Operator CLI command failed: ${args.slice(0, 2).join(' ')}`); }
}
const identity = JSON.parse(run(['whoami']));
if (identity.email !== 'hlahtuntheinbatman12@gmail.com') throw new Error('Wrong CLI account');
const projects = JSON.parse(run(['projects','list','--output','json']));
if (!projects.some(p => p.ref === ref && p.name === 'hackathon' && p.linked)) throw new Error('Wrong linked project');
const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!publishable?.startsWith('sb_publishable_')) throw new Error('Application publishable key required for schema preflight');
const readiness = createClient(url, publishable, { auth: { persistSession: false, autoRefreshToken: false } });
await withProvisioningSchema(readiness, async () => {
const keys = JSON.parse(run(['projects','api-keys',`--remote=${ref}`,'--reveal','--output','json']));
const key = keys.find(k => k.type === 'secret')?.api_key;
if (!key) throw new Error('Operator secret key unavailable');
const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const file = '.env.campusfix-demo.json';
let stored;
try { stored = JSON.parse(await readFile(file, 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') throw error; stored = { projectRef: ref, actors: {} }; }
if (stored.projectRef !== ref) throw new Error('Wrong stored actor target');
const definitions = [
  ['studentA','Student A','student'],['studentB','Student B','student'],['teacher','Teacher','teacher'],
  ['staff','Dorm A Maintenance','staff'],['unmatched','Dorm B Maintenance','staff'],
  ['office','University Office','office'],['moderator','Independent Reviewer','student'],
];
for (const [name, displayName, role] of definitions) {
  if (!stored.actors[name]) {
    const email = `campusfix-${name.toLowerCase()}@example.invalid`;
    const password = randomBytes(24).toString('base64url');
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { display_name: displayName } });
    if (error || !data.user) throw new Error(`Provisioning failed for ${name}: ${error?.code ?? 'unknown'}`);
    stored.actors[name] = { email, password, id: data.user.id, displayName, role };
    await writeFile(file, JSON.stringify(stored, null, 2), { mode: 0o600 });
  }
}
// Only UUIDs/allowlisted roles reach operator SQL. No credentials enter SQL or logs.
const uuid = /^[0-9a-f-]{36}$/;
const updates = definitions.map(([name,,role]) => {
  const actor = stored.actors[name];
  if (!uuid.test(actor.id)) throw new Error('Invalid actor UUID');
  return `update campusfix.members set approved=true,registration_pending=false,role='${role}' where user_id='${actor.id}';`;
});
const assignments = `
insert into campusfix.service_assignments(user_id,service,location_id) values
 ('${stored.actors.staff.id}','dorm-maintenance','demo-dorm-a'),
 ('${stored.actors.unmatched.id}','dorm-maintenance','demo-dorm-b') on conflict do nothing;
insert into campusfix.review_assignments(user_id,service) values
 ${['dorm-maintenance','academic-office','announcements'].map(service => `('${stored.actors.moderator.id}','${service}')`).join(',')} on conflict do nothing;`;
const sqlFile = '.env.campusfix-provision.sql';
await writeFile(sqlFile, `begin;\n${updates.join('\n')}\n${assignments}\ncommit;\n`, { mode: 0o600 });
run(['db','query','--remote','--file',sqlFile,'--yes']);
console.log('PASS: seven synthetic Auth actors approved; trusted roles and exact demo assignments provisioned.');
console.log('Private operator handoff: .env.campusfix-demo.json (ignored). No credentials printed.');
});
