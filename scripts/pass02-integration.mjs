// Opt-in hosted regression: ordinary sessions and real progressively enhanced app forms.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {randomUUID,createHash,createHmac} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {createServerClient} from '@supabase/ssr';
import sharp from 'sharp';
const ref='hzjxeltklxfbgdlkspqz',url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if(!process.argv.includes('--authorized')||new URL(url).hostname!==`${ref}.supabase.co`)throw new Error('Exact authorized target required');
const handoff=JSON.parse(await readFile('.env.campusfix-demo.json','utf8'));assert.equal(handoff.projectRef,ref);
const base='http://localhost:3000',clients={},jars={},records=[],evidence={startedAt:new Date().toISOString(),checks:[],records};
const guest=createClient(url,key,{auth:{persistSession:false}});
async function rpc(c,name,args={}){const r=await c.rpc(name,args);if(r.error)throw new Error(`${name}: ${r.error.code} ${r.error.message}`);return r.data;}
async function denied(c,name,args={}){const r=await c.rpc(name,args);assert.ok(r.error,`${name} must deny`);assert.notEqual(r.error.code,'PGRST202');}
async function check(name,fn){try{await fn();evidence.checks.push({name,status:'PASS'});console.log(`PASS: ${name}`);}catch(e){evidence.checks.push({name,status:'FAIL',error:e.message});throw e;}finally{await save();}}
async function save(){await writeFile('.env.campusfix-pass02-evidence.json',JSON.stringify(evidence,null,2),{mode:0o600});}
const discover=(c,mode='home',filters={},id)=>rpc(c,'campusfix_discover',{p_mode:mode,p_filters:filters,...(id?{p_id:id}:{})});
const one=async(c,mode,id)=>(await discover(c,mode,{},id)).posts[0];
const input={type:'issue',category:'dorm-electrical',location:'demo-dorm-a',title:'Synthetic Pass02 validation issue',body:'Fictional regression content for CampusFix; no actual incident.',anonymous:true,confidential:false};
async function create(c,change={}){const id=await rpc(c,'campusfix_create',{p_input:{...input,...change}});records.push(id);await save();return id;}
const cookie=name=>Array.from(jars[name],([n,v])=>`${n}=${v}`).join('; ');
const decode=v=>v.replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
async function submitImage(bytes,mime,title,changes={},actor='studentA'){
 const page=await fetch(`${base}/posts/new`,{headers:{cookie:cookie(actor)}});assert.equal(page.status,200);
 const html=await page.text();const form=[...html.matchAll(/<form\b[\s\S]*?<\/form>/g)].find(m=>m[0].includes('aria-label="Submit issue"'))?.[0];assert.ok(form,'Real composer form');
 const data=new FormData();
 for(const tag of form.matchAll(/<input\b[^>]*>/g)){const name=/name="([^"]*)"/.exec(tag[0])?.[1],value=/value="([^"]*)"/.exec(tag[0])?.[1];if(name?.startsWith('$ACTION'))data.append(decode(name),decode(value??''));}
 for(const[n,v]of Object.entries({...input,title,anonymous:'on',synthetic:'on',...changes}))if(v!==false)data.set(n,String(v));
 data.set('image',new File([bytes],`synthetic.${mime.split('/')[1]}`,{type:mime}));
 const request=new Request(`${base}/posts/new`,{method:'POST',headers:{cookie:cookie(actor),origin:base},body:data,redirect:'manual'});const payloadBytes=(await request.clone().arrayBuffer()).byteLength;assert.ok(payloadBytes<4*1024*1024,'Multipart stays below configured 4 MiB request envelope');const result=await fetch(request);
 const location=result.headers.get('location');
 if(result.status===303&&location?.includes('created=')){const id=new URL(location,base).searchParams.get('created');records.push(id);await save();return {id,payloadBytes};}
 return {status:result.status,html:await result.text()};
}
try{
 await check('Seven ordinary password sessions and SSR cookies',async()=>{for(const[name,actor]of Object.entries(handoff.actors)){const jar=new Map();jars[name]=jar;const c=createServerClient(url,key,{cookies:{getAll:()=>Array.from(jar,([name,value])=>({name,value})),setAll:xs=>xs.forEach(x=>jar.set(x.name,x.value))}});assert.equal((await c.auth.signInWithPassword({email:actor.email,password:actor.password})).error,null);clients[name]=c;}});
 const {studentA:a,studentB:b,staff,unmatched,moderator,office}=clients;
 await check('Discovery filters precede paging; stable sort and private search isolation',async()=>{
  const seed=JSON.parse(await readFile('.env.campusfix-community.json','utf8'));assert.equal(seed.posts.length,16);
  const page1=await discover(guest),page2=await discover(guest,'home',{offset:12});assert.equal(page1.posts.length,12);assert.equal(page1.hasMore,true);assert.ok(page2.posts.length>=4);assert.ok(!page2.posts.some(p=>page1.posts.some(x=>x.id===p.id)));
  assert.deepEqual((await discover(guest)).posts.map(p=>p.id),page1.posts.map(p=>p.id));
  const later=page2.posts[0];assert.equal((await discover(guest,'home',{q:later.title})).posts[0].id,later.id);
  const filtered=await discover(guest,'home',{group:'Dormitory',category:'dorm-electrical',status:'resolved',type:'issue'});assert.ok(filtered.posts.length);assert.ok(filtered.posts.every(p=>p.categoryId==='dorm-electrical'&&p.status==='resolved'&&p.type==='issue'));
  const supported=(await discover(guest,'home',{sort:'supported'})).posts;assert.ok(supported.every((p,i)=>!i||supported[i-1].starCount>=p.starCount));
  const privateId=await create(a,{confidential:true,title:'Synthetic hidden keyword isolation'});
  for(const c of [guest,b,staff]){const r=await discover(c,'home',{q:'Synthetic hidden keyword isolation'});assert.deepEqual(r,{posts:[],hasMore:false});}
  assert.equal((await one(moderator,'review',privateId)).visibility,'confidential');await rpc(moderator,'campusfix_moderate',{p_id:privateId,p_version:0,p_action:'keep',p_reason:'Fictional private review completed.'});assert.equal((await one(moderator,'review',privateId)).id,privateId);
  for(const mode of ['home','relevant','mine']){const r=await discover(mode==='home'?guest:a,mode,{q:'fan'});assert.ok(r.posts.every(p=>(p.title+' '+p.body).toLowerCase().includes('fan')));}
  await denied(guest,'campusfix_discover',{p_mode:'mine'});await denied(a,'campusfix_discover',{p_filters:{sort:'untrusted'}});
 });
 await check('Owner editing, optimistic concurrency, preserved support and academic re-review',async()=>{
  const id=await create(a);await rpc(b,'campusfix_support',{p_id:id,p_supported:true});
  await denied(b,'campusfix_edit',{p_id:id,p_version:0,p_title:'Unauthorized changed title',p_body:input.body});
  await rpc(a,'campusfix_edit',{p_id:id,p_version:0,p_title:'Synthetic corrected issue title',p_body:input.body});
  const p=await one(a,'mine',id);assert.equal(p.version,1);assert.equal(p.starCount,1);assert.equal(p.authorLabel,'Anonymous student');assert.equal(p.role,'student');assert.equal(p.categoryId,input.category);assert.equal(p.locationId,input.location);
  await Promise.all(Array.from({length:8},()=>rpc(b,'campusfix_support',{p_id:id,p_supported:true})));assert.equal((await one(guest,'home',id)).starCount,1);
  await rpc(b,'campusfix_support',{p_id:id,p_supported:false});assert.equal((await one(guest,'home',id)).starCount,0);await rpc(b,'campusfix_support',{p_id:id,p_supported:true});
  await denied(a,'campusfix_edit',{p_id:id,p_version:0,p_title:'Stale title attempt',p_body:input.body});
  await denied(b,'campusfix_withdraw',{p_id:id,p_version:1});
  await denied(unmatched,'campusfix_transition',{p_id:id,p_expected:'open',p_next:'in_progress',p_response:input.body});await denied(b,'campusfix_moderate',{p_id:id,p_version:0,p_action:'hide',p_reason:'Unauthorized moderation attempt.'});
  await rpc(staff,'campusfix_transition',{p_id:id,p_expected:'open',p_next:'in_progress',p_response:'Fictional maintenance acknowledged for regression.'});await rpc(a,'campusfix_transition',{p_id:id,p_expected:'in_progress',p_next:'resolved'});assert.equal((await one(guest,'home',id)).status,'resolved');await rpc(a,'campusfix_transition',{p_id:id,p_expected:'resolved',p_next:'open'});assert.equal((await one(guest,'home',id)).status,'open');
  const academic=await create(a,{category:'uni-academic',location:'',title:'Synthetic constructive course workflow'});await rpc(moderator,'campusfix_moderate',{p_id:academic,p_version:0,p_action:'publish',p_reason:'Nonidentifying fictional process feedback.'});assert.ok(await one(guest,'home',academic));await rpc(a,'campusfix_edit',{p_id:academic,p_version:0,p_title:'Synthetic revised course workflow',p_body:input.body});assert.equal(await one(guest,'home',academic),undefined);assert.equal((await one(moderator,'review',academic)).moderation,'pending');
 });
 await check('Unattested reservations, arbitrary direct uploads and raw private tables denied',async()=>{
  await denied(a,'campusfix_create_with_image',{p_input:input,p_nonce:randomUUID(),p_hash:'a'.repeat(64),p_size:12,p_signature:'b'.repeat(64)});
  const upload=await a.storage.from('campusfix-reports').upload(`${randomUUID()}.webp`,Buffer.from('invalid'),{contentType:'image/webp'});assert.ok(upload.error);
  for(const name of ['campusfix_discover_base','campusfix_feed_legacy'])await denied(a,name,name.includes('discover')?{p_mode:'mine'}:{p_mode:'mine'});
 });
 await check('Pending objects stay inaccessible; wrong actor/finalization and abandoned draft denied',async()=>{
  const bytes=await sharp({create:{width:12,height:12,channels:3,background:'white'}}).webp().toBuffer(),nonce=randomUUID(),hash=createHash('sha256').update(bytes).digest('hex');assert.ok(process.env.CAMPUSFIX_UPLOAD_SECRET,'Server test attestation configured');
  const signature=createHmac('sha256',process.env.CAMPUSFIX_UPLOAD_SECRET).update(`${handoff.actors.studentA.id}:${nonce}:${hash}:${bytes.length}`).digest('hex');
  const draft=await rpc(a,'campusfix_create_with_image',{p_input:input,p_nonce:nonce,p_hash:hash,p_size:bytes.length,p_signature:signature});records.push(draft.postId);await save();
  assert.equal(await one(guest,'home',draft.postId),undefined);assert.equal(await rpc(guest,'campusfix_image_path',{p_id:draft.postId}),null);
  assert.ok((await b.storage.from('campusfix-reports').upload(draft.objectPath,bytes,{contentType:'image/webp'})).error);assert.equal((await a.storage.from('campusfix-reports').upload(draft.objectPath,bytes,{contentType:'image/webp'})).error,null);
  for(const c of [guest,a,b])assert.ok((await c.storage.from('campusfix-reports').download(draft.objectPath)).error);
  for(const c of [a,b])await denied(c,'campusfix_finish_image',{p_id:draft.postId,p_width:12,p_height:12,p_signature:'0'.repeat(64)});
  await rpc(a,'campusfix_withdraw',{p_id:draft.postId,p_version:0});assert.equal((await one(a,'mine',draft.postId)).withdrawn,true);assert.ok((await a.storage.from('campusfix-reports').download(draft.objectPath)).error);
 });
 await check('Valid near-3-MiB image passes real multipart app upload with measured overhead',async()=>{const bytes=await sharp({create:{width:1020,height:1024,channels:3,background:'white'}}).png({compressionLevel:0}).toBuffer();assert.ok(bytes.length>3*1024*1024*.99&&bytes.length<=3*1024*1024);const r=await submitImage(bytes,'image/png','Synthetic near-limit upload');assert.ok(r.id,'Near-limit upload persists');evidence.nearLimit={imageBytes:bytes.length,multipartBytes:r.payloadBytes};assert.equal((await one(guest,'home',r.id)).image.width,1020);assert.equal((await fetch(`${base}/api/posts/${r.id}/image`)).status,200);await rpc(a,'campusfix_withdraw',{p_id:r.id,p_version:0});assert.equal((await fetch(`${base}/api/posts/${r.id}/image`)).status,404);});
 const uploaded=[];
 await check('Real application JPEG, PNG and WebP uploads persist sanitized images',async()=>{
  for(const format of ['jpeg','png','webp']){
   const bytes=await sharp({create:{width:36,height:24,channels:3,background:'#c44719'}}).toFormat(format).toBuffer();
   const result=await submitImage(bytes,`image/${format}`,`Synthetic ${format} upload validation`,{priority:({jpeg:'low',png:'medium',webp:'high'})[format]});assert.ok(result.id,`Upload ${format}: ${result.status}; ${result.html?.includes('Image upload did not complete')?'Storage/finalization failed':'No redirect'}`);
   const post=await one(guest,'home',result.id);assert.equal(post.priority,({jpeg:'low',png:'medium',webp:'high'})[format]);assert.equal(post.image.src,`/api/posts/${result.id}/image`);assert.equal(post.image.width,36);assert.equal(post.authorLabel,'Anonymous student');
   const path=await rpc(guest,'campusfix_image_path',{p_id:result.id});assert.ok(path.endsWith('.webp'));assert.ok(!path.includes(handoff.actors.studentA.id));
   const response=await fetch(`${base}${post.image.src}`);assert.equal(response.status,200);assert.ok(response.headers.get('cache-control').includes('no-store'));assert.equal(response.headers.get('content-type'),'image/webp');const persisted=Buffer.from(await response.arrayBuffer()),expected=await sharp(bytes,{failOn:'warning',limitInputPixels:25_000_000}).rotate().webp({quality:82}).toBuffer();assert.equal(createHash('sha256').update(persisted).digest('hex'),createHash('sha256').update(expected).digest('hex'),'Stored image exactly matches server-sanitized bytes');assert.equal((await sharp(persisted).metadata()).format,'webp');
   assert.equal((await guest.storage.from('campusfix-reports').download(path)).error,null);const info=await guest.storage.from('campusfix-reports').info(path);assert.equal(info.error,null);const metadata=JSON.stringify(info.data),dto=JSON.stringify(post);for(const actor of Object.values(handoff.actors)){assert.ok(!metadata.includes(actor.id)&&!metadata.includes(actor.email),'Storage metadata identity protection');assert.ok(!dto.includes(actor.id)&&!dto.includes(actor.email),'Public DTO identity protection');}uploaded.push({id:result.id,path});
  }
 });
 await check('Server rejects malformed, spoofed, oversized and restricted report uploads',async()=>{
  const png=await sharp({create:{width:10,height:10,channels:3,background:'white'}}).png().toBuffer();
  for(const [bytes,mime,changes]of [[Buffer.from('not an image'),'image/png',{}],[png,'image/jpeg',{}],[Buffer.alloc(3*1024*1024+1),'image/png',{}],[png,'image/png',{confidential:'on'}],[png,'image/png',{category:'uni-academic',location:''}]]){const result=await submitImage(bytes,mime,'Synthetic rejected upload',changes);assert.ok(!result.id);assert.equal(result.status,200);assert.ok(result.html.includes('role="alert"'));}
 });
 await check('Download-only Storage prevents signing, replacement and hidden/withdrawn retrieval',async()=>{
  for(const {id,path} of uploaded){
   for(const c of [guest,a,b]){assert.ok((await c.storage.from('campusfix-reports').createSignedUrl(path,60)).error,'Signing must be denied');const many=await c.storage.from('campusfix-reports').createSignedUrls([path],60);assert.ok(many.error||many.data?.every(item=>item.error&&!item.signedUrl),'Batch signing must be denied');}
   assert.ok((await b.storage.from('campusfix-reports').upload(path,Buffer.from('replacement'),{contentType:'image/webp',upsert:true})).error);const listing=await guest.storage.from('campusfix-reports').list();assert.ok(listing.error||listing.data?.length===0,'Listing denied');
   const p=await one(a,'mine',id);if(id===uploaded[0].id){await rpc(b,'campusfix_flag',{p_id:id,p_reason:'misleading'});await rpc(moderator,'campusfix_moderate',{p_id:id,p_version:0,p_action:'hide',p_reason:'Fictional image hide regression.'});assert.equal((await one(moderator,'review',id)).moderation,'hidden');}else await rpc(a,'campusfix_withdraw',{p_id:id,p_version:p.version});
   assert.equal(await one(guest,'home',id),undefined);assert.equal(await rpc(guest,'campusfix_image_path',{p_id:id}),null);
   for(const c of [guest,a,b,moderator])assert.ok((await c.storage.from('campusfix-reports').download(path)).error,'Stored bytes must no longer be retrievable');
   assert.equal((await fetch(`${base}/api/posts/${id}/image`)).status,404,'Image route denies access');const detail=await fetch(`${base}/posts/${id}`),html=await detail.text();assert.ok(detail.status===404||(detail.status===200&&html.includes('NEXT_HTTP_ERROR_FALLBACK;404')),'Next streamed not-found response');assert.ok(!html.includes(`Synthetic ${id===uploaded[0].id?'jpeg':id===uploaded[1].id?'png':'webp'} upload validation`),'Hidden report title absent from rendered payload');
  }
 });
 await check('Targeted public announcements remain public and route to intended audience',async()=>{const seeds=JSON.parse(await readFile('.env.campusfix-community.json','utf8'));const id=seeds.posts.find(p=>p.index===14).id;assert.ok(await one(guest,'home',id));assert.ok(await one(a,'relevant',id));assert.equal(await one(staff,'relevant',id),undefined);assert.equal((await one(office,'mine',id)).role,'office');assert.equal((await discover(unmatched,'relevant',{q:'lounge fan'})).posts.length,0);});
 evidence.finishedAt=new Date().toISOString();console.log(`PASS: ${evidence.checks.length} Pass02 live groups.`);
}catch(e){console.error(`FAIL: ${e.message}`);process.exitCode=1;}
finally{
 let cleaned=0;for(const id of records){try{const p=await one(clients.studentA,'mine',id);if(p&&!p.withdrawn){await rpc(clients.studentA,'campusfix_withdraw',{p_id:id,p_version:p.version});cleaned++;}}catch(e){console.error(`Cleanup incomplete: ${e.message}`);process.exitCode=1;}}
 evidence.cleanup={softWithdrawn:cleaned,total:records.length};await save();console.log('Synthetic regression records retained privately with soft withdrawal; no physical deletion.');
}
