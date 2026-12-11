import {PriorityField} from '@/components/campusfix/priority-field';
import {notFound} from 'next/navigation';
import {z} from 'zod';
import {Shell} from '@/components/campusfix/shell';
import {ActionForm} from '@/components/campusfix/action-form';
import {editPost} from '@/features/campusfix/actions';
import {getFeed} from '@/features/campusfix/data';
export const metadata={title:'Edit post | CampusFix'};
export default async function Page({params}:{params:Promise<{id:string}>}) {
 const {id}=await params;if(!z.uuid().safeParse(id).success)notFound();
 const result=await getFeed('mine',id);const post=result.posts[0];
 if(!result.error&&(!post||!post.allowedActions.includes('edit')))notFound();
 return <Shell><h1>Edit your post</h1>{result.error?<p role="alert">{result.error}</p>:<><p className="notice">Category, location, anonymity and visibility stay unchanged. Academic feedback returns to independent review after editing. Support and response history are preserved.</p><ActionForm action={editPost} label="Save changes"><input type="hidden" name="id" value={id}/><input type="hidden" name="version" value={post.version}/>{post.type==='issue'&&<PriorityField value={post.priority??'medium'}/>}<label>Title<input name="title" defaultValue={post.title} required minLength={3} maxLength={100}/></label><label>Description<textarea name="body" defaultValue={post.body} rows={7} required minLength={10} maxLength={1500}/></label></ActionForm></>}</Shell>;
}
