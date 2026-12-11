'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { announcementInput, issueInput, transitionInput, viewerSchema, registrationInput } from './contracts';
import {editInput} from './discovery';
import {uploadIssue} from './image-upload';

export type ActionState = { error?: string; success?: string };
const value = (form: FormData, key: string) => String(form.get(key) ?? '');
const idSchema = z.uuid();
async function member() {
  const client = await createClient();
  const { data, error } = await client.auth.getClaims();
  if (error || !data?.claims.sub) throw new Error('Sign in to continue.');
  const result = await client.rpc('campusfix_viewer');
  const viewer = viewerSchema.safeParse(result.data);
  if (result.error || !viewer.success || !viewer.data.approved) throw new Error('Operator approval is required for this controlled demo.');
  return { client, viewer: viewer.data,actorId:String(data.claims.sub) };
}
function refreshFeeds() {
  revalidatePath('/', 'layout');
  for (const path of ['/', '/relevant', '/my-posts', '/moderation', '/posts/[id]']) revalidatePath(path, 'page');
}
export async function authenticate(_: ActionState, form: FormData): Promise<ActionState> {
  const mode = value(form, 'mode');
  const input = z.object({ email: z.email().max(254), password: z.string().min(8).max(128) }).safeParse({ email: value(form, 'email').trim(), password: value(form, 'password') });
  if (!input.success) return { error: 'Enter a valid email and password of 8–128 characters.' };
  try {
    const client = await createClient();
    if (mode === 'signup') {
      const registration = registrationInput.safeParse({ ...input.data, displayName: value(form, 'displayName') });
      if (!registration.success) return { error: 'Enter a display name of 1–60 characters.' };
      const { data, error } = await client.auth.signUp({ ...input.data, options: { data: { display_name: registration.data.displayName } } });
      if (error) return { error: 'Registration could not be completed. Ask the demo operator for help.' };
      if (!data.session) return { success: 'Account created. Check your email if confirmation is requested, then sign in.' };
      const membership = await client.rpc('campusfix_viewer');
      const viewer = viewerSchema.safeParse(membership.data);
      if (membership.error || !viewer.success || !viewer.data.approved) return { success: 'Account created and signed in. Immediate Student participation is not enabled on this server yet; ask the demo operator to finish the signup update.' };
    } else {
      if (mode !== 'login') return { error: 'Invalid authentication request.' };
      const { error } = await client.auth.signInWithPassword(input.data);
      if (error) return { error: 'Unable to sign in. Check your email and password.' };
    }
  } catch { return { error: 'Authentication is unavailable. Please try again.' }; }
  revalidatePath('/', 'layout');
  redirect(mode === 'signup' ? '/relevant' : '/');
}
export async function signOut() {
  const client = await createClient();
  await client.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/');
}
export async function createPost(_: ActionState, form: FormData): Promise<ActionState> {
  let id: string;
  try {
    const { client, viewer,actorId } = await member();
    const kind = value(form, 'type');
    if (value(form, 'synthetic') !== 'on') return { error: 'Confirm that this is synthetic demo content.' };
    const raw = { ...(form.has('priority')?{priority:value(form,'priority')}:{}), category: value(form, 'category'), title: value(form, 'title'), body: value(form, 'body'), location: value(form, 'location'), anonymous: form.get('anonymous') === 'on', confidential: form.get('confidential') === 'on', audience: value(form, 'audience') };
    if (kind !== 'issue' && kind !== 'announcement') return { error: 'Choose a valid post type.' };
    const input = kind === 'issue' ? issueInput.safeParse(raw) : announcementInput.safeParse(raw);
    if (!input.success) return { error: input.error.issues.map(i => i.message).join(' ') };
    if (kind === 'announcement' && viewer.role === 'student') return { error: 'A provisioned publisher role is required.' };
    const file=form.get('image');
    if(file instanceof File&&file.size>0) {
      if(kind!=='issue'||raw.confidential||raw.category==='uni-academic')return {error:'Images are available only for ordinary public issue reports.'};
      id=await uploadIssue(client,actorId,{...input.data,type:kind},file);
    }else{
      const result = await client.rpc('campusfix_create', { p_input: { ...input.data, type: kind } });
      if (result.error || typeof result.data !== 'string') return { error: 'Post was not saved. Check your permissions and category, then retry.' };
      id = result.data;
    }
    refreshFeeds();
  } catch (error) { return { error: error instanceof Error ? error.message : 'Post was not saved.' }; }
  redirect(`/my-posts?created=${encodeURIComponent(id)}`);
}
export async function interact(_: ActionState, form: FormData): Promise<ActionState> {
  try {
    const { client, viewer } = await member();
    const id = idSchema.parse(value(form, 'id'));
    const action = value(form, 'action');
    let result;
    if(action==='withdraw') {
      if(form.get('confirm')!=='on')return {error:'Confirm withdrawal first.'};
      const version=z.coerce.number().int().nonnegative().parse(value(form,'version'));
      result=await client.rpc('campusfix_withdraw',{p_id:id,p_version:version});
    }else if (action === 'star') {
      const supported = z.enum(['true','false']).parse(value(form, 'supported')) === 'true';
      result = await client.rpc('campusfix_support', { p_id: id, p_supported: supported });
    } else if (action === 'flag') {
      const reason = z.enum(['unrelated','spam','harassment','misleading','private_info','wrong_category']).parse(value(form, 'reason'));
      result = await client.rpc('campusfix_flag', { p_id: id, p_reason: reason });
    } else if (action === 'moderate') {
      if (!viewer.reviewer) return { error: 'Independent reviewer permission required.' };
      const decision = z.enum(['keep','hide','publish']).parse(value(form, 'decision'));
      const reason = z.string().trim().min(3).max(500).parse(value(form, 'reason'));
      if (decision === 'publish' && form.get('safe') !== 'on') return { error: 'Confirm independent review for nonidentifying constructive content.' };
      result = await client.rpc('campusfix_moderate', { p_id: id, p_action: decision, p_reason: reason, p_version:z.coerce.number().int().nonnegative().parse(value(form,'version')) });
    } else if (action === 'transition') {
      const input = transitionInput.parse({ id, expected: value(form, 'expected'), next: value(form, 'next'), response: value(form, 'response') });
      if (['resolved','open'].includes(input.next) && form.get('confirm') !== 'on') return { error: 'Confirm this status change first.' };
      result = await client.rpc('campusfix_transition', { p_id: id, p_expected: input.expected, p_next: input.next, p_response: input.response });
    } else return { error: 'Invalid action.' };
    if (result.error) return { error: action==='moderate'&&result.error.code==='40001'?'This post changed. Refresh and review the current content before making a decision.':'Change was not saved. Refresh and check your permissions or the current post status.' };
    refreshFeeds();
    return { success: 'Saved.' };
  } catch (error) {
    return { error: error instanceof z.ZodError ? 'Check the form values and try again.' : error instanceof Error ? error.message : 'Change was not saved.' };
  }
}
export async function editPost(_:ActionState,form:FormData):Promise<ActionState> {
 let id:string;
 try {
 const {client}=await member();
 const input=editInput.parse({id:value(form,'id'),version:value(form,'version'),title:value(form,'title'),body:value(form,'body'),...(form.has('priority')?{priority:value(form,'priority')}:{})});
 const result=await client.rpc('campusfix_edit',{p_id:input.id,p_version:input.version,p_title:input.title,p_body:input.body,...(input.priority?{p_priority:input.priority}:{})});
 if(result.error)return {error:'Edit was not saved. Refresh the post and check your permissions. Academic edits require renewed review.'};
 id=input.id;refreshFeeds();
 }catch{return {error:'Check the title and description, then try again.'};}
 redirect(`/posts/${id}`);
}
