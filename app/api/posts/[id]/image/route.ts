import {createClient} from '@/lib/supabase/server';
import {z} from 'zod';
export const dynamic='force-dynamic';
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}) {
 const {id}=await params;
 const headers={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff'};
 if(!z.uuid().safeParse(id).success)return new Response(null,{status:404,headers});
 const client=await createClient();
 const path=await client.rpc('campusfix_image_path',{p_id:id});
 if(path.error||!path.data)return new Response(null,{status:404,headers});
 const result=await client.storage.from('campusfix-reports').download(path.data);
 if(result.error||!result.data)return new Response(null,{status:404,headers});
 return new Response(result.data,{headers:{...headers,'Content-Type':'image/webp','Content-Disposition':'inline; filename="campusfix-report.webp"'}});
}
