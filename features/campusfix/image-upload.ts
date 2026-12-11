import 'server-only';
import {createHmac,createHash,randomUUID} from 'node:crypto';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database,Json} from '@/lib/supabase/database.types';
import {validateImage} from './image-validation';
import {z} from 'zod';

export class UploadOutcomeUncertainError extends Error {
 constructor() {
  super('We could not confirm whether your image report was published. Check My Posts before creating another report.');
  this.name='UploadOutcomeUncertainError';
 }
}

export async function uploadIssue(client:SupabaseClient<Database>,actorId:string,input:Json,file:File) {
 if(file.size>3*1024*1024)throw new Error('Image must be no larger than 3 MB.');
 const image=await validateImage(Buffer.from(await file.arrayBuffer()),file.type);
 const secret=process.env.CAMPUSFIX_UPLOAD_SECRET;
 if(!secret)throw new Error('Image uploads are not configured. Please try again later.');
 const nonce=randomUUID(),hash=createHash('sha256').update(image.bytes).digest('hex');
 const sign=(message:string)=>createHmac('sha256',secret).update(message).digest('hex');
 const draft=await (async()=>{
  try {
   const created=await client.rpc('campusfix_create_with_image',{p_input:input,p_nonce:nonce,p_hash:hash,p_size:image.bytes.length,p_signature:sign(`${actorId}:${nonce}:${hash}:${image.bytes.length}`)});
   if(created.error)throw new Error('Reservation failed');
   return z.object({postId:z.uuid(),objectPath:z.string().regex(/^[0-9a-f-]+\.webp$/)}).parse(created.data);
  }catch {
   throw new Error('The image report could not be prepared. It has not been published. Check your membership and issue category, then retry.');
  }
 })();
 try {
  const uploaded=await client.storage.from('campusfix-reports').upload(draft.objectPath,image.bytes,{contentType:'image/webp',cacheControl:'0',upsert:false});
  if(uploaded.error)throw new Error('Upload failed');
 }catch {
  // Finish has not been called. Close the pending upload capability before cleanup.
  let withdrawn=false,cleaned=false;
  try { const result=await client.rpc('campusfix_withdraw',{p_id:draft.postId,p_version:0}); withdrawn=!result.error; }catch { /* Cleanup must still be attempted. */ }
  try {
   const result=await client.storage.from('campusfix-reports').remove([draft.objectPath]);
   cleaned=!result.error&&!!result.data?.some(object=>object.name===draft.objectPath);
  }catch { /* Report cleanup uncertainty without exposing transport details. */ }
  throw new Error(`Image upload failed. The report was not published. ${withdrawn?'The draft was withdrawn.':'Draft withdrawal could not be confirmed.'}${cleaned?'':' Image cleanup could not be confirmed.'} Your form is preserved; please try again.`);
 }
 try {
  const completed=await client.rpc('campusfix_finish_image',{p_id:draft.postId,p_width:image.width,p_height:image.height,p_signature:sign(`finish:${actorId}:${draft.postId}:${draft.objectPath}:${hash}:${image.width}:${image.height}`)});
  if(!completed.error)return draft.postId;
 }catch { /* A lost response does not imply the transaction failed. */ }
 // Never compensate an uncertain finish: it may already have published successfully.
 try {
  const confirmed=await client.rpc('campusfix_image_path',{p_id:draft.postId});
  if(!confirmed.error&&confirmed.data===draft.objectPath)return draft.postId;
 }catch { /* An unavailable read cannot establish non-publication. */ }
 throw new UploadOutcomeUncertainError();
}
