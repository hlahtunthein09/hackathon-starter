import{readFile,writeFile}from'node:fs/promises';
import{execFileSync}from'node:child_process';
import{createClient}from'@supabase/supabase-js';
import{demoContent}from'./demo-content.mjs';
const ref='hzjxeltklxfbgdlkspqz',url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if(!process.argv.includes('--authorized')||new URL(url).hostname!==`${ref}.supabase.co`)throw new Error('Authorized expected target required');
const cli='C:/Users/User/scoop/shims/supabase.exe';
const run=args=>{try{return execFileSync(cli,args,{encoding:'utf8',stdio:['ignore','pipe','pipe']});}catch{throw new Error('Seed operator command failed');}};
if(JSON.parse(run(['whoami'])).email!=='hlahtuntheinbatman12@gmail.com')throw new Error('Wrong account');
if(!JSON.parse(run(['projects','list','--output','json'])).some(p=>p.ref===ref&&p.linked&&p.name==='hackathon'))throw new Error('Wrong target');
const handoff=JSON.parse(await readFile('.env.campusfix-demo.json','utf8'));const clients={};
assertTarget(handoff.projectRef);
function assertTarget(value){if(value!==ref)throw new Error('Wrong saved target');}
for(const[name,actor]of Object.entries(handoff.actors)){const c=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});if((await c.auth.signInWithPassword({email:actor.email,password:actor.password})).error)throw new Error(`Demo login failed: ${name}`);clients[name]=c;}
async function ok(c,name,args){const{data,error}=await c.rpc(name,args);if(error)throw new Error(`${name}: ${error.code} ${error.message}`);return data;}
const file='.env.campusfix-community.json';let saved;
try{saved=JSON.parse(await readFile(file,'utf8'));}catch(error){if(error.code!=='ENOENT')throw error;saved={projectRef:ref,posts:[]};}assertTarget(saved.projectRef);
for(let index=0;index<demoContent.length;index++){
 const spec=demoContent[index];
 if(saved.posts.some(p=>p.index===index))continue;
 const input={type:spec.type??'issue',category:spec.category,location:spec.location??'',title:spec.title,body:spec.body,anonymous:spec.anonymous??false,confidential:false,...(spec.audience?{audience:spec.audience}:{})};
 const c=clients[spec.actor];const id=await ok(c,'campusfix_create',{p_input:input});
 saved.posts.push({index,id,actor:spec.actor});await writeFile(file,JSON.stringify(saved,null,2),{mode:0o600});
 if(spec.review)await ok(clients.moderator,'campusfix_moderate',{p_id:id,p_version:0,p_action:'publish',p_reason:'Fictional constructive process suggestion; no individual named.'});
 for(const supporter of spec.stars??[])await ok(clients[supporter],'campusfix_support',{p_id:id,p_supported:true});
 if(spec.response)await ok(clients.staff,'campusfix_transition',{p_id:id,p_expected:'open',p_next:'in_progress',p_response:spec.response});
 if(spec.state==='resolved')await ok(c,'campusfix_transition',{p_id:id,p_expected:spec.response?'in_progress':'open',p_next:'resolved'});
 console.log(`Created fictional community post ${index+1}/${demoContent.length}`);
}
const uuid=/^[0-9a-f-]{36}$/;
const sql=saved.posts.map(({index,id})=>{if(!uuid.test(id))throw new Error('Invalid seeded UUID');const spec=demoContent[index];return `update campusfix.posts set created_at=now()-interval '${(demoContent.length-index)*17} minutes'${spec.image?`,demo_image_id='${spec.image}'`:''} where id='${id}';`;}).join('\n');
await writeFile('.env.campusfix-community.sql',`begin;\n${sql}\ncommit;`,{mode:0o600});run(['db','query','--remote','--file','.env.campusfix-community.sql','--yes']);
const plan=JSON.parse(await readFile('docs/pass02-data-plan.json','utf8'));assertTarget(plan.projectRef);
for(const id of plan.retirePostIds){if(!uuid.test(id))throw new Error('Invalid cleanup UUID');for(const c of Object.values(clients)){const posts=await ok(c,'campusfix_feed',{p_mode:'mine',p_id:id});if(posts[0]){if(!posts[0].withdrawn)await ok(c,'campusfix_withdraw',{p_id:id,p_version:posts[0].version});break;}}}
console.log('PASS: 16 fictional posts, real support/response/status history, curated images and exact prior-test soft withdrawals. No records deleted.');
