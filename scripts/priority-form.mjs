// Browserless native Server Action verification; no visual acceptance claim.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createServerClient} from '@supabase/ssr';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,base='http://localhost:3000';
if(!process.argv.includes('--authorized')||new URL(url).hostname!=='hzjxeltklxfbgdlkspqz.supabase.co')throw new Error('Exact authorized target required');
const actor=JSON.parse(await readFile('.env.campusfix-demo.json','utf8')).actors.studentA,jar=new Map();
const c=createServerClient(url,key,{cookies:{getAll:()=>Array.from(jar,([name,value])=>({name,value})),setAll:xs=>xs.forEach(x=>jar.set(x.name,x.value))}});
const cookie=()=>Array.from(jar,([n,v])=>`${n}=${v}`).join('; '),decode=v=>v.replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&amp;','&');
async function submit(path,label,fields){const html=await(await fetch(base+path,{headers:{cookie:cookie()}})).text(),form=[...html.matchAll(/<form\b[\s\S]*?<\/form>/g)].find(m=>m[0].includes(`aria-label="${label}"`))?.[0];assert.ok(form);assert.ok(form.includes('name="priority"'));assert.ok(form.includes('not an official institutional assessment'));
 const data=new FormData();for(const tag of form.matchAll(/<input\b[^>]*>/g)){const n=/name="([^"]*)"/.exec(tag[0])?.[1],v=/value="([^"]*)"/.exec(tag[0])?.[1];if(n?.startsWith('$ACTION'))data.append(decode(n),decode(v??''));}for(const[n,v]of Object.entries(fields))data.set(n,String(v));return fetch(base+path,{method:'POST',headers:{cookie:cookie(),origin:base},body:data,redirect:'manual'});}
let id;
try{
 assert.equal((await c.auth.signInWithPassword(actor)).error,null);
 const title='Synthetic native priority form',body='Fictional native form persistence verification.';
 const response=await submit('/posts/new','Submit issue',{type:'issue',category:'dorm-electrical',location:'demo-dorm-a',title,body,anonymous:'on',synthetic:'on',priority:'low'});assert.equal(response.status,303);
 id=new URL(response.headers.get('location'),base).searchParams.get('created');assert.ok(id);await writeFile('.env.campusfix-priority-form.json',JSON.stringify({id,withdrawn:false}),{mode:0o600});
 assert.equal((await c.rpc('campusfix_feed',{p_id:id})).data[0].priority,'low');
 const edit=await submit(`/posts/${id}/edit`,'Save changes',{id,version:0,title,body,priority:'high'});assert.equal(edit.status,303);assert.equal((await c.rpc('campusfix_feed',{p_id:id})).data[0].priority,'high');
 const detail=await(await fetch(`${base}/posts/${id}`)).text();assert.ok(detail.includes('Reported priority:'));assert.ok(detail.includes('priority-high'));
 const announcements=await(await fetch(base+'/announcements?type=issue&priority=high&sort=priority')).text();assert.ok(!announcements.includes('name="type"'));assert.ok(!announcements.includes('name="priority"'));assert.ok(!announcements.includes('Highest Priority'));assert.ok(announcements.includes('Welcome to the CampusFix community demo'));
 const home=await(await fetch(base+'/?priority=high&sort=priority')).text();assert.ok(home.includes('name="priority"'));assert.ok(home.includes('Highest Priority'));
 console.log('PASS: real native priority creation/edit, rendered detail, URL filters and CF-01 announcement controls.');
}finally{if(id){const p=(await c.rpc('campusfix_feed',{p_mode:'mine',p_id:id})).data[0];const r=await c.rpc('campusfix_withdraw',{p_id:id,p_version:p.version});assert.equal(r.error,null);await writeFile('.env.campusfix-priority-form.json',JSON.stringify({id,withdrawn:true}),{mode:0o600});}await c.auth.signOut();}
