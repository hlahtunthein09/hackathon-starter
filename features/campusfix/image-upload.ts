import 'server-only';
import {createHmac,createHash,randomUUID} from 'node:crypto';
import type {SupabaseClient} from '@supabase/supabase-js';
import type {Database,Json} from '@/lib/supabase/database.types';
import {validateImage} from './image-validation';
import {z} from 'zod';
export async function uploadIssue(client:SupabaseClient<Database>,actorId:string,input:Json,file:File) {
 if(file.size>5*1024*1024)throw new Error('Image must be no larger than 5 MB.');
 const image=await validateImage(Buffer.from(await file.arrayBuffer()),file.type);
 const secret=process.env.CAMPUSFIX_UPLOAD_SECRET;
 if(!secret)throw new Error('Image uploads are not configured. Please try again later.');
 const nonce=randomUUID(),hash=createHash('sha256').update(image.bytes).digest('hex');
 const sign=(message:string)=>createHmac('sha256',secret).update(message).digest('hex');
 const created=await client.rpc('campusfix_create_with_image',{p_input:input,p_nonce:nonce,p_hash:hash,p_size:image.bytes.length,p_signature:sign(`${actorId}:${nonce}:${hash}:${image.bytes.length}`)});
 if(created.error)throw new Error('The image report could not be prepared. Check your membership and issue category.');
 const draft=z.object({postId:z.uuid(),objectPath:z.string().regex(/^[0-9a-f-]+\.webp$/)}).parse(created.data);
 try {
 const uploaded=await client.storage.from('campusfix-reports').upload(draft.objectPath,image.bytes,{contentType:'image/webp',cacheControl:'0',upsert:false});
 if(uploaded.error)throw new Error('Upload failed');
 const completed=await client.rpc('campusfix_finish_image',{p_id:draft.postId,p_width:image.width,p_height:image.height,p_signature:sign(`finish:${actorId}:${draft.postId}:${draft.objectPath}:${hash}:${image.width}:${image.height}`)});
 if(completed.error)throw new Error('Finalization failed');
 return draft.postId;
 }catch {
 // Pending objects are never publicly readable. Best-effort cleanup, then withdraw the draft.
 await client.storage.from('campusfix-reports').remove([draft.objectPath]);
 await client.rpc('campusfix_withdraw',{p_id:draft.postId,p_version:0});
 throw new Error('Image upload did not complete. The draft was not published. Please try again.');
 }
}
