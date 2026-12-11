import Link from 'next/link';
import { getContext, type FeedMode } from '@/features/campusfix/data';
import { Shell } from './shell';
import { PostCard } from './post-card';
import { getDiscovery } from '@/features/campusfix/data';
import { discoveryInput,parseFilters,filterHref,type SearchParams } from '@/features/campusfix/discovery';
import { DiscoveryForm } from './discovery-form';
import { PenLine, Megaphone, ArrowRight } from 'lucide-react';

export async function Feed({ mode, title, params={},announcements=false }: { mode: FeedMode; title: string; params?:SearchParams;announcements?:boolean }) {
  const context = await getContext();
  const allowed = mode === 'home' || (context.viewer?.approved && (mode !== 'review' || context.viewer.reviewer));
  const parsed=parseFilters(params);const filters=parsed.success?parsed.data:discoveryInput.parse({});
  const result = allowed&&parsed.success ? await getDiscovery(mode,filters) : null;
  const path = announcements?'/announcements':{ home: '/', relevant: '/relevant', mine: '/my-posts', review: '/moderation' }[mode];
  return <Shell><header className="page-header"><div><p className="page-context">Life at KBU</p><h1>{mode==='home'&&!announcements?'Campus community':title}</h1></div><span className="demo-indicator">Fictional demo</span></header>
    <nav className="feed-tabs" aria-label="Feed view"><Link href="/" aria-current={mode==='home'&&!announcements?'page':undefined}>Home feed</Link><Link href="/relevant" aria-current={mode==='relevant'?'page':undefined}>Relevant to you</Link><Link href="/announcements" aria-current={announcements?'page':undefined}>Announcements</Link></nav>
    <div className="feed-body">{context.viewer?.approved?<section className="compact-composer" aria-label="Create a community post"><span className="avatar">{context.viewer.displayName.slice(0,2).toUpperCase()}</span><Link href="/posts/new" className="composer-prompt">What’s happening on campus?</Link><Link href="/posts/new" className="composer-action"><PenLine size={19}/><span>Report an issue</span></Link>{context.viewer.role!=='student'&&<Link href="/posts/new?type=announcement" className="composer-action"><Megaphone size={19}/><span>Announcement</span></Link>}</section>:<p className="guest-welcome"><Link href="/auth/login">Sign in</Link> to support an issue or share an update.</p>}
    <DiscoveryForm filters={filters} path={path}/>
    {!parsed.success&&<p role="alert" className="notice">Check your filters. Search is limited to 100 characters and categories must match the listed options.</p>}
    {mode === 'relevant' && <p className="muted">Announcements for your role, your public posts, and issues in your assigned service and building. Sample routes only.</p>}
    {!allowed && <p className="notice">{context.signedIn ? 'Approved demo membership and any required reviewer permission are needed.' : <Link href="/auth/login">Sign in to view this feed.</Link>}</p>}
    {result?.error && <p role="alert" className="notice">{result.error}</p>}
    {result && !result.error && result.posts.length === 0 && <div className="empty-state"><h2>No posts match just yet.</h2><p>Try a different search or broaden your filters.</p><Link href={path}>Clear filters</Link></div>}
    {result?.posts.map(post => <PostCard key={post.id} post={post} review={mode === 'review'} privateDetails={mode === 'mine' || mode === 'review'} />)}
    {result && !result.error && <nav aria-label="Feed pages" className="pagination">{filters.offset > 0 && <Link href={filterHref(path,filters,Math.max(0,filters.offset-12))}>Newer posts</Link>}{result.hasMore && <Link href={filterHref(path,filters,filters.offset+12)}>Older posts<ArrowRight size={16}/></Link>}</nav>}
    </div></Shell>;
}
export function feedOffset(value?: string) {
  const offset = Number(value ?? 0);
  return Number.isInteger(offset) && offset >= 0 && offset <= 10000 ? offset : 0;
}
