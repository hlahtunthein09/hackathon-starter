// Explicitly authorized fictional records; only ordinary user sessions perform RPCs.
import assert from 'node:assert/strict';
import { readFile,writeFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';
const ref='hzjxeltklxfbgdlkspqz';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if(!process.argv.includes('--authorized') || new URL(url).hostname!==`${ref}.supabase.co`) throw new Error('Authorized expected target required');
const store=JSON.parse(await readFile('.env.campusfix-demo.json','utf8'));assert.equal(store.projectRef,ref);
async function login(name) {
  const c=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const actor=store.actors[name];
  assert.equal((await c.auth.signInWithPassword({email:actor.email,password:actor.password})).error,null);
  return c;
}
const a=await login('studentA');const reviewer=await login('moderator');
async function ok(c,name,args) { const result=await c.rpc(name,args);assert.equal(result.error,null);return result.data; }
async function deny(c,name,args) { const result=await c.rpc(name,args);assert.ok(result.error,`${name} should reject null/forbidden input`);assert.notEqual(result.error.code,'PGRST202'); }
const created=new Map();
const input={type:'issue',category:'uni-academic',location:'',title:'Synthetic reviewer own confidential feedback',body:'Fictional self-review denial test, with no real personal information.',anonymous:true,confidential:true};
try {
const own=await ok(reviewer,'campusfix_create',{p_input:input});created.set(own,reviewer);
assert.equal((await ok(reviewer,'campusfix_feed',{p_mode:'review',p_id:own})).length,0);
await deny(reviewer,'campusfix_moderate',{p_id:own,p_version:0,p_action:'hide',p_reason:'Synthetic self review must fail.'});
assert.equal((await ok(reviewer,'campusfix_feed',{p_mode:'mine',p_id:own}))[0].moderation,'pending');
console.log('PASS: assigned independent reviewer cannot review/moderate their own report.');
const id=await ok(a,'campusfix_create',{p_input:{...input,category:'dorm-electrical',location:'demo-dorm-a',title:'Synthetic null-input boundary fixture',confidential:false}});
created.set(id,a);
await deny(a,'campusfix_create',{p_input:null});
await deny(a,'campusfix_support',{p_id:id,p_supported:null});
await deny(a,'campusfix_support',{p_id:null,p_supported:true});
await deny(a,'campusfix_transition',{p_id:id,p_expected:null,p_next:'resolved'});
await deny(a,'campusfix_transition',{p_id:id,p_expected:'open',p_next:null});
await deny(a,'campusfix_flag',{p_id:id,p_reason:null});
await deny(reviewer,'campusfix_moderate',{p_id:id,p_version:0,p_action:null,p_reason:'Synthetic invalid action'});
await deny(reviewer,'campusfix_moderate',{p_id:id,p_version:0,p_action:'hide',p_reason:null});
const post=(await ok(a,'campusfix_feed',{p_mode:'home',p_id:id}))[0];
assert.equal(post.status,'open');assert.equal(post.starCount,0);assert.equal(post.moderation,'published');
assert.equal((await ok(reviewer,'campusfix_private_notes',{p_id:id})).lastDecision,null);
console.log('PASS: null mutation inputs rejected; failed moderation rolls back visibility/event changes.');

}finally{for(const[id,c]of created){const p=(await ok(c,'campusfix_feed',{p_mode:'mine',p_id:id}))[0];if(!p.withdrawn)await ok(c,'campusfix_withdraw',{p_id:id,p_version:p.version});}await writeFile('.env.campusfix-boundary-cleanup.json',JSON.stringify({exactCreatedIds:[...created.keys()],softWithdrawn:true}),{mode:0o600});}
