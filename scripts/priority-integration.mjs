import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createClient} from '@supabase/supabase-js';
import {assertUnapproved} from './assert-unapproved.mjs';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if(!process.argv.includes('--authorized')||new URL(url).hostname!=='hzjxeltklxfbgdlkspqz.supabase.co')throw new Error('Exact authorized target required');
const handoff=JSON.parse(await readFile('.env.campusfix-demo.json','utf8')),clients={},records=[],checks=[];
const guest=createClient(url,key,{auth:{persistSession:false}});
async function rpc(c,name,args={}){const r=await c.rpc(name,args);assert.equal(r.error,null,name);return r.data;}
async function denied(c,name,args,code){const r=await c.rpc(name,args);assert.equal(r.error?.code,code,name);}
async function save(){await writeFile('.env.campusfix-priority-evidence.json',JSON.stringify({checks,records}),{mode:0o600});}
async function check(name,fn){await fn();checks.push({name,status:'PASS'});await save();console.log('PASS: '+name);}
const discover=(c,mode='home',filters={},id)=>rpc(c,'campusfix_discover',{p_mode:mode,p_filters:filters,...(id?{p_id:id}:{})});
const one=async(c,id,mode='home')=>(await discover(c,mode,{},id)).posts[0];
const input={type:'issue',category:'dorm-electrical',location:'demo-dorm-a',title:'Synthetic priority regression',body:'Fictional priority regression content only.',anonymous:true,confidential:false};
async function create(c,extra={}){const id=await rpc(c,'campusfix_create',{p_input:{...input,...extra}});records.push({id,actor:c===clients.office?'office':'studentA'});await save();return id;}
try{
 for(const name of ['studentA','studentB','staff','moderator','office']){const c=createClient(url,key,{auth:{persistSession:false}});assert.equal((await c.auth.signInWithPassword(handoff.actors[name])).error,null);clients[name]=c;}
 const {studentA:a,studentB:b,staff,moderator,office}=clients;let id;
 await check('Default and explicit priorities persist; invalid values and announcement priority rejected',async()=>{
  id=await create(a);assert.equal((await one(guest,id)).priority,'medium');
  for(const priority of ['low','medium','high'])assert.equal((await one(guest,await create(a,{priority}))).priority,priority);
  for(const priority of [null,'',1,'urgent'])await denied(a,'campusfix_create',{p_input:{...input,priority}},'22023');
  const notice={type:'announcement',category:'administrative',audience:'all'};
  const announcement=await create(office,notice);assert.equal((await one(guest,announcement)).priority,null);
  await denied(office,'campusfix_create',{p_input:{...input,...notice,priority:'high'}},'22023');
  await denied(office,'campusfix_edit',{p_id:announcement,p_version:0,p_title:input.title,p_body:input.body,p_priority:'high'},'22023');
 });
 await check('Owner priority edit is versioned; cross-user, stale, hidden and withdrawn edits denied',async()=>{
  const args={p_id:id,p_version:0,p_title:input.title,p_body:input.body,p_priority:'high'};
  await denied(b,'campusfix_edit',args,'42501');await denied(a,'campusfix_edit',{...args,p_priority:null},'22023');
  await rpc(a,'campusfix_edit',args);assert.equal((await one(guest,id)).priority,'high');assert.equal((await one(guest,id)).version,1);
  await denied(a,'campusfix_edit',{...args,p_priority:'low'},'40001');
  await rpc(a,'campusfix_edit',{p_id:id,p_version:1,p_title:input.title,p_body:input.body});assert.equal((await one(guest,id)).priority,'high');
  await rpc(b,'campusfix_support',{p_id:id,p_supported:true});assert.equal((await one(guest,id)).priority,'high');
  await rpc(staff,'campusfix_transition',{p_id:id,p_expected:'open',p_next:'in_progress',p_response:'Synthetic authorized staff response.'});
  await rpc(a,'campusfix_transition',{p_id:id,p_expected:'in_progress',p_next:'resolved'});assert.equal((await one(guest,id)).priority,'high');
  await rpc(moderator,'campusfix_moderate',{p_id:id,p_action:'hide',p_reason:'Synthetic privacy isolation.',p_version:2});
  await denied(a,'campusfix_edit',{...args,p_version:2},'42501');assert.equal(await one(guest,id),undefined);
  await rpc(a,'campusfix_withdraw',{p_id:id,p_version:2});await denied(a,'campusfix_edit',{...args,p_version:3},'42501');
 });
 await check('Academic priority edits require re-review; stale publication and confidential leakage denied',async()=>{
  const academic=await create(a,{category:'uni-academic',location:'',priority:'low'});
  await rpc(moderator,'campusfix_moderate',{p_id:academic,p_action:'publish',p_reason:'Synthetic safe review.',p_version:0});
  await rpc(a,'campusfix_edit',{p_id:academic,p_version:0,p_title:input.title,p_body:input.body,p_priority:'high'});
  assert.equal(await one(guest,academic),undefined);await denied(moderator,'campusfix_moderate',{p_id:academic,p_action:'publish',p_reason:'Synthetic stale review.',p_version:0},'40001');
  await rpc(moderator,'campusfix_moderate',{p_id:academic,p_action:'publish',p_reason:'Synthetic current review.',p_version:1});assert.equal((await one(guest,academic)).priority,'high');
  const confidential=await create(a,{confidential:true,priority:'high'});assert.equal((await one(a,confidential,'mine')).priority,'high');assert.equal((await one(moderator,confidential,'review')).priority,'high');
  for(const c of [guest,b,staff])assert.equal((await discover(c,'home',{priority:'high',sort:'priority'},confidential)).posts.length,0);
  assert.equal((await discover(staff,'relevant',{priority:'high'},confidential)).posts.length,0);
 });
 await check('Priority filtering precedes pagination and sorting uses stable time/ID ties with announcements last',async()=>{
  for(let i=0;i<13;i++)await create(a,{title:`Synthetic priority page ${i}`,priority:i%3===0?'high':i%3===1?'medium':'low'});
  const all=[];for(let offset=0;;offset+=12){const page=await discover(guest,'home',{sort:'priority',offset});all.push(...page.posts);if(!page.hasMore)break;}
  const rank={high:3,medium:2,low:1},expected=[...all].sort((x,y)=>(rank[y.priority]??0)-(rank[x.priority]??0)||Date.parse(y.createdAt)-Date.parse(x.createdAt)||y.id.localeCompare(x.id));
  assert.deepEqual(all.map(p=>p.id),expected.map(p=>p.id));assert.equal(new Set(all.map(p=>p.id)).size,all.length);
  assert.deepEqual((await discover(guest,'home',{sort:'priority'})).posts.map(p=>p.id),all.slice(0,12).map(p=>p.id));
  for(const priority of ['low','medium','high']){const filtered=[];for(let offset=0;;offset+=12){const page=await discover(guest,'home',{priority,sort:'priority',offset});filtered.push(...page.posts);if(!page.hasMore)break;}assert.deepEqual(filtered.map(p=>p.id),all.filter(p=>p.priority===priority).map(p=>p.id));}
  for(const priority of [null,'urgent',1]){const r=await guest.rpc('campusfix_discover',{p_filters:{priority}});assert.ok(r.error);}
 });
 await check('CF-02 unapproved authorization assertions use existing fixtures and successful controls',async()=>{
  const actor=JSON.parse(await readFile('.env.campusfix-registration.json','utf8')),c=createClient(url,key,{auth:{persistSession:false}});
  assert.equal((await c.auth.signInWithPassword(actor)).error,null);assert.equal((await rpc(c,'campusfix_viewer')).approved,false);
  await assertUnapproved(c);await c.auth.signOut();
 });
}catch(e){console.error('FAIL: '+e.message);process.exitCode=1;}finally{
 for(const record of records){const c=clients[record.actor],p=await one(c,record.id,'mine');if(p&&!p.withdrawn)await rpc(c,'campusfix_withdraw',{p_id:p.id,p_version:p.version});record.withdrawn=true;await save();}
 for(const c of Object.values(clients))await c.auth.signOut();
}
