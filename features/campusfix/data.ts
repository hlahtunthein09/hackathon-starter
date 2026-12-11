import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { parsePostCard, viewerSchema, privateNotesSchema, type Viewer, type PostCard } from './contracts';

export type FeedMode = 'home' | 'relevant' | 'mine' | 'review';
export async function getPrivateNotes(id: string) {
  try {
    const client = await createClient();
    const { data, error } = await client.rpc('campusfix_private_notes', { p_id: id });
    if (error) return { notes: null, error: 'Private review details are unavailable.' };
    return { notes: data ? privateNotesSchema.parse(data) : null, error: null };
  } catch { return { notes: null, error: 'Private review details are unavailable.' }; }
}
export async function getContext(): Promise<{ signedIn: boolean; viewer: Viewer | null; error: string | null }> {
  try {
    const client = await createClient();
    const { data, error } = await client.auth.getClaims();
    if (error || !data?.claims.sub) return { signedIn: false, viewer: null, error: null };
    const result = await client.rpc('campusfix_viewer');
    if (result.error) return { signedIn: true, viewer: null, error: 'Demo membership is not available yet.' };
    return { signedIn: true, viewer: result.data ? viewerSchema.parse(result.data) : null, error: null };
  } catch {
    return { signedIn: false, viewer: null, error: 'The campus service is unavailable. Please try again.' };
  }
}
export async function getFeed(mode: FeedMode, id?: string, offset = 0): Promise<{ posts: PostCard[]; error: string | null }> {
  try {
    const client = await createClient();
    const { data, error } = await client.rpc('campusfix_feed', { p_mode: mode, p_id: id ?? null, p_offset: offset });
    if (error) return { posts: [], error: 'The feed is unavailable. Demo database setup or membership may still be pending.' };
    if (!Array.isArray(data)) throw new Error('Invalid feed');
    return { posts: data.map(parsePostCard), error: null };
  } catch {
    return { posts: [], error: 'The feed could not be loaded. Please try again.' };
  }
}
