// Read-only rendered-page checks, using actual SSR sessions; no browser automation.
import assert from 'node:assert/strict';
import{readFile,writeFile}from'node:fs/promises';
import{createServerClient}from'@supabase/ssr';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,base='http://localhost:3000';
assert.equal(new URL(url).hostname,'hzjxeltklxfbgdlkspqz.supabase.co');
const actors=JSON.parse(await readFile('.env.campusfix-demo.json','utf8')),seed=JSON.parse(await readFile('.env.campusfix-community.json','utf8'));
const guest=await(await fetch(base)).text(),primary=html=>/<nav\b[^>]*aria-label="Primary"[\s\S]*?<\/nav>/.exec(html)?.[0];
assert.ok(primary(guest));assert.ok(!primary(guest).includes('href="/my-posts"'));assert.ok(!primary(guest).includes('create-button'));
for(const actor of Object.values(actors.actors))assert.ok(!guest.includes(actor.id)&&!guest.includes(actor.email),'No raw identity in public rendered payload');
for(const[name,actor]of Object.entries(actors.actors)){
 const jar=new Map(),c=createServerClient(url,key,{cookies:{getAll:()=>Array.from(jar,([name,value])=>({name,value})),setAll:xs=>xs.forEach(x=>jar.set(x.name,x.value))}});assert.equal((await c.auth.signInWithPassword({email:actor.email,password:actor.password})).error,null);
 const cookie=Array.from(jar,([n,v])=>`${n}=${v}`).join('; '),html=await(await fetch(base,{headers:{cookie}})).text(),nav=primary(html);assert.ok(nav.includes('create-button'));assert.equal(nav.includes('href="/moderation"'),name==='moderator');
 const compose=await(await fetch(base+'/posts/new',{headers:{cookie}})).text();assert.ok(compose.includes('aria-label="Submit issue"'));assert.equal(compose.includes('<option value="announcement">'),actor.role!=='student');
 const review=await(await fetch(base+'/moderation',{headers:{cookie}})).text();if(name!=='moderator')assert.ok(review.includes('any required reviewer permission are needed'));
 const edit=await fetch(`${base}/posts/${seed.posts.find(p=>p.index===0).id}/edit`,{headers:{cookie}}),body=await edit.text();if(name==='studentA')assert.ok(body.includes('The lounge fan keeps stopping mid-afternoon'));else assert.ok(edit.status===404||(edit.status===200&&body.includes('NEXT_HTTP_ERROR_FALLBACK;404')));
}
console.log('PASS: guest plus seven role/reviewer navigation, compose permissions, protected review and owner edit pages; no public raw identity.');
await writeFile('.env.campusfix-navigation-evidence.json',JSON.stringify({status:'PASS',roles:7,guest:true,manualVisual:'NOT_RUN'}),{mode:0o600});
