import Link from 'next/link';
import { getContext, getFeed, type FeedMode } from '@/features/campusfix/data';
import { Shell } from './shell';
import { PostCard } from './post-card';

export async function Feed({ mode, title, offset = 0 }: { mode: FeedMode; title: string; offset?: number }) {
  const context = await getContext();
  const allowed = mode === 'home' || (context.viewer?.approved && (mode !== 'review' || context.viewer.reviewer));
  const result = allowed ? await getFeed(mode, undefined, offset) : null;
  const path = { home: '/', relevant: '/relevant', mine: '/my-posts', review: '/moderation' }[mode];
  return <Shell><header className="page-header"><h1>{title}</h1>{context.viewer?.approved && <Link href="/posts/new" className="button">Create a post</Link>}</header>
    {mode === 'home' && <p className="muted">Campus issues and public announcements, newest first.</p>}
    {mode === 'relevant' && <p className="muted">Announcements for your role, your public posts, and issues in your assigned service and building. Sample routes only.</p>}
    {!allowed && <p className="notice">{context.signedIn ? 'Approved demo membership and any required reviewer permission are needed.' : <Link href="/auth/login">Sign in to view this feed.</Link>}</p>}
    {result?.error && <p role="alert" className="notice">{result.error}</p>}
    {result && !result.error && result.posts.length === 0 && <p className="empty-state">No posts here yet.</p>}
    {result?.posts.map(post => <PostCard key={post.id} post={post} review={mode === 'review'} privateDetails={mode === 'mine' || mode === 'review'} />)}
    {result && !result.error && <nav aria-label="Feed pages" className="pagination">{offset > 0 && <Link href={`${path}?offset=${Math.max(0, offset - 20)}`}>Newer posts</Link>}{result.posts.length === 20 && <Link href={`${path}?offset=${offset + 20}`}>Older posts</Link>}</nav>}
  </Shell>;
}
export function feedOffset(value?: string) {
  const offset = Number(value ?? 0);
  return Number.isInteger(offset) && offset >= 0 && offset <= 10000 ? offset : 0;
}
