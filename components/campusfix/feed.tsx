import Link from 'next/link';
import { getContext, getDiscovery, type FeedMode } from '@/features/campusfix/data';
import { PostCard } from './post-card';
import { discoveryInput, parseFilters, filterHref, type SearchParams } from '@/features/campusfix/discovery';
import { DiscoveryForm } from './discovery-form';
import { PenLine, Megaphone, ArrowRight } from 'lucide-react';

export async function Feed({ mode, title, params = {}, announcements = false }: { mode: FeedMode; title: string; params?: SearchParams; announcements?: boolean }) {
  const context = await getContext();
  const allowed = mode === 'home' || (context.viewer?.approved && (mode !== 'review' || context.viewer.reviewer));
  const parsed = parseFilters(params);
  const filters = parsed.success ? parsed.data : discoveryInput.parse({});
  const result = allowed && parsed.success ? await getDiscovery(mode, filters) : null;
  const path = announcements ? '/announcements' : { home: '/', relevant: '/relevant', mine: '/my-posts', review: '/moderation' }[mode];
  const hasFilters = !!(filters.q || filters.group || filters.category || filters.status || filters.priority || (filters.type && !announcements));
  return <>
    <header className="page-header"><h1>{mode === 'home' && !announcements ? 'Home feed' : title}</h1><span className="demo-indicator">Fictional demo</span></header>
    <div className="feed-body">
      {context.viewer?.approved ? <section className="compact-composer" aria-label="Create a community post">
        <div className="composer-entry"><span className="avatar" aria-hidden="true">{context.viewer.displayName.slice(0, 2).toUpperCase()}</span><Link href="/posts/new" className="composer-prompt">Report an issue on campus<PenLine size={20} aria-hidden="true"/></Link></div>
        {context.viewer.role !== 'student' && <div className="composer-shortcuts"><Link href="/posts/new" className="composer-action" aria-label="Report an issue"><PenLine size={18} aria-hidden="true"/><span>Report an issue</span></Link><Link href="/posts/new?type=announcement" className="composer-action" aria-label="Create announcement"><Megaphone size={18} aria-hidden="true"/><span>Announcement</span></Link></div>}
      </section> : context.signedIn ? <div className="guest-welcome"><div><strong>Your account is awaiting approval</strong><p>You can browse now. Ask the demo operator for posting access.</p></div><Link href="/account" className="text-action">My account</Link></div> : <section className="guest-welcome"><div><strong>Report campus issues. Follow the response.</strong><p>Sign in to support reports and participate with approval.</p></div><Link href="/auth/login" className="button">Sign in</Link></section>}
      <DiscoveryForm key={filterHref(path, filters, filters.offset)} filters={filters} path={path}/>
      {!parsed.success && <p role="alert" className="notice">Check {parsed.error.issues.map(issue => issue.path.join(' ')).join(', ')}. Choose a listed option; search can contain up to 100 characters.</p>}
      {mode === 'relevant' && <p className="feed-explanation">Updates for your role, your reports, and issues your team is responsible for.</p>}
      {mode === 'mine' && <p className="feed-explanation">Follow your reports and staff responses. Private and withdrawn posts remain here with their current visibility.</p>}
      {mode === 'review' && <p className="feed-explanation">Independent review of reports in your review scope. Moderation controls visibility; reporters confirm resolution.</p>}
      {!allowed && <p className="notice">{context.signedIn ? 'Approved demo membership and any required reviewer permission are needed.' : <Link href="/auth/login">Sign in to view this feed.</Link>}</p>}
      {result?.error && <p role="alert" className="notice">{result.error}</p>}
      {result && !result.error && result.posts.length === 0 && <div className="empty-state"><h2>{hasFilters ? 'No matching posts' : mode === 'review' ? 'No reports awaiting your review' : mode === 'mine' ? 'Your reports will appear here' : 'No updates here yet'}</h2><p>{hasFilters ? 'Try a different search or broaden your filters.' : mode === 'review' ? 'New reports will appear here when they need your independent review.' : mode === 'mine' ? 'Report an issue to follow its progress and staff responses here.' : 'Check back for campus reports and announcements.'}</p>{hasFilters ? <Link href={path}>Clear filters</Link> : mode === 'mine' && context.viewer?.approved ? <Link href="/posts/new">Report an issue</Link> : null}</div>}
      {result?.posts.map(post => <PostCard key={post.id} post={post} review={mode === 'review'} privateDetails={mode === 'mine' || mode === 'review'}/>)}
      {result && !result.error && <nav aria-label="Feed pages" className="pagination">{filters.offset > 0 && <Link href={filterHref(path, filters, Math.max(0, filters.offset - 12))}>Newer posts</Link>}{result.hasMore && <Link href={filterHref(path, filters, filters.offset + 12)}>Older posts<ArrowRight size={16} aria-hidden="true"/></Link>}</nav>}
    </div>
  </>;
}
export function feedOffset(value?: string) {
  const offset = Number(value ?? 0);
  return Number.isInteger(offset) && offset >= 0 && offset <= 10000 ? offset : 0;
}
