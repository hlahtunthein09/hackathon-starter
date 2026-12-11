import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createClient} from '@supabase/supabase-js';

// Every protected mutation uses an existing fixture and a successful authorized control.
// Only this new fixture is changed; curated community posts are never mutated.
export async function assertUnapproved(unapproved) {
 const handoff=JSON.parse(await readFile('.env.campusfix-demo.json','utf8')),clients=[];
 async function login(name){const c=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false}});assert.equal((await c.auth.signInWithPassword(handoff.actors[name])).error,null);clients.push(c);return c;}
 async function ok(c,name,args){const r=await c.rpc(name,args);assert.equal(r.error,null,name);return r.data;}
 async function deny(name,args){const r=await unapproved.rpc(name,args);assert.equal(r.error?.code,'42501',name+' must deny authorization on a valid fixture');}
 const a=await login('studentA'),b=await login('studentB'),staff=await login('staff'),reviewer=await login('moderator');let id;
 const input={type:'issue',category:'dorm-electrical',location:'demo-dorm-a',title:'Synthetic membership positive control',body:'Fictional existing fixture for authorization checks.',anonymous:true};
 try {
  await deny('campusfix_create',{p_input:input});
  id=await ok(a,'campusfix_create',{p_input:input});
  await writeFile('.env.campusfix-unapproved-cleanup.json',JSON.stringify({id,withdrawn:false}),{mode:0o600});
  assert.equal((await ok(a,'campusfix_feed',{p_mode:'mine',p_id:id}))[0].id,id);
  await deny('campusfix_support',{p_id:id,p_supported:true});await ok(b,'campusfix_support',{p_id:id,p_supported:true});
  const transition={p_id:id,p_expected:'open',p_next:'in_progress',p_response:'Fictional authorized maintenance response.'};
  await deny('campusfix_transition',transition);await ok(staff,'campusfix_transition',transition);
  await ok(b,'campusfix_flag',{p_id:id,p_reason:'misleading'});
  const decision={p_id:id,p_action:'keep',p_reason:'Fictional authorized review control.',p_version:0};
  await deny('campusfix_moderate',decision);await ok(reviewer,'campusfix_moderate',decision);
  const edit={p_id:id,p_version:0,p_title:input.title,p_body:input.body};
  await deny('campusfix_edit',edit);await ok(a,'campusfix_edit',edit);
  await deny('campusfix_discover',{p_mode:'mine'});await ok(a,'campusfix_discover',{p_mode:'mine'});
 }finally{
  if(id){const post=(await ok(a,'campusfix_feed',{p_mode:'mine',p_id:id}))[0];if(!post.withdrawn)await ok(a,'campusfix_withdraw',{p_id:id,p_version:post.version});await writeFile('.env.campusfix-unapproved-cleanup.json',JSON.stringify({id,withdrawn:true}),{mode:0o600});}
  for(const c of clients)await c.auth.signOut();
 }
}
