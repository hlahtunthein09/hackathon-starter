import Link from 'next/link';
import type { ReactNode } from 'react';
import { getContext } from '@/features/campusfix/data';
import { signOut } from '@/features/campusfix/actions';

export async function Shell({ children }: { children: ReactNode }) {
  const context = await getContext();
  return <div className="campus-shell">
    <a className="skip-link" href="#content">Skip to content</a>
    <aside className="campus-sidebar">
      <Link href="/" className="wordmark">KBU CampusFix</Link>
      <p className="muted">Your voice. Our campus.</p>
      <nav aria-label="Primary">
        <Link href="/">Home Feed</Link>
        {context.signedIn && <><Link href="/relevant">Relevant Feed</Link><Link href="/my-posts">My Posts</Link><Link href="/posts/new">Create a post</Link></>}
        {context.viewer?.reviewer && <Link href="/moderation">Review queue</Link>}
        <Link href="/account">{context.signedIn ? 'My account' : 'Sign in'}</Link>
      </nav>
      {context.viewer && <p>{context.viewer.displayName}<br /><span className="muted">{context.viewer.role} · {context.viewer.approved ? 'Demo member' : 'Approval pending'}</span></p>}
      {context.signedIn && <form action={signOut}><button type="submit">Sign out</button></form>}
      <p className="prototype-note">Controlled prototype · synthetic content only. Not an official KBU service. For emergencies, use existing official channels.</p>
    </aside>
    <main id="content" className="campus-main" tabIndex={-1}>{children}</main>
  </div>;
}
