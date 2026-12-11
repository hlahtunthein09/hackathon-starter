// Operator setup changes membership only; assertions use an ordinary authenticated session.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';
const ref='hzjxeltklxfbgdlkspqz';
if(!process.argv.includes('--authorized') || new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname!==`${ref}.supabase.co`) throw new Error('Authorized expected target required');
const cli='C:/Users/User/scoop/shims/supabase.exe';
const run=args=>execFileSync(cli,args,{encoding:'utf8',stdio:['ignore','pipe','pipe']});
if(JSON.parse(run(['whoami'])).email!=='hlahtuntheinbatman12@gmail.com') throw new Error('Wrong CLI account');
const projects=JSON.parse(run(['projects','list','--output','json']));
assert.ok(projects.some(p=>p.ref===ref && p.linked && p.name==='hackathon'));
const store=JSON.parse(await readFile('.env.campusfix-demo.json','utf8'));
assert.equal(store.projectRef,ref);
const actor=store.actors.studentB;
assert.match(actor.id,/^[0-9a-f-]{36}$/);
const c=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
assert.equal((await c.auth.signInWithPassword({email:actor.email,password:actor.password})).error,null);
const before=await c.rpc('campusfix_viewer');assert.equal(before.data.approved,true);
const file='.env.campusfix-membership.sql';
async function setApproved(value) {
  await writeFile(file,`update campusfix.members set approved=${value} where user_id='${actor.id}';`,{mode:0o600});
  try { run(['db','query','--remote','--file',file,'--yes']); }
  catch { throw new Error('Operator membership update failed'); }
}
try {
  await setApproved(false);
  const viewer=await c.rpc('campusfix_viewer');assert.equal(viewer.data.approved,false);
  assert.ok((await c.rpc('campusfix_create',{p_input:{type:'issue',category:'dorm-electrical',location:'demo-dorm-a',title:'Synthetic blocked intake',body:'Fictional blocked unapproved-member test.'}})).error);
  assert.ok((await c.rpc('campusfix_feed',{p_mode:'mine'})).error);
  assert.equal((await c.rpc('campusfix_feed',{p_mode:'home'})).error,null);
  console.log('PASS: real authenticated unapproved membership cannot post or access private feeds.');
} finally {
  await setApproved(true);
  const restored=await c.rpc('campusfix_viewer');assert.equal(restored.data.approved,true);
  console.log('PASS: Student B approval restored for the demo.');
}
