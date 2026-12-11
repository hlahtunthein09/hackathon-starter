import Link from 'next/link';
import Image from 'next/image';
import { Suspense, type ReactNode } from 'react';
import { getContext } from '@/features/campusfix/data';
import { signOut } from '@/features/campusfix/actions';
import { Navigation } from './navigation';
import { ContextSidebar } from './context-sidebar';
import { LogOut, Plus } from 'lucide-react';
import { Avatar } from './avatar';

export async function Shell({ children }: { children: ReactNode }) {
  const context = await getContext();
  return <div className="campus-shell">
    <a className="skip-link" href="#content">Skip to content</a>
    <aside className="campus-sidebar">
      <Link href="/" className="wordmark"><Image src="/images/KBU_main_logo_4K.png" alt="" width={40} height={40}/><span>CampusFix</span></Link><p className="campus-identity">Kasem Bundit University</p>
      <Navigation signedIn={context.signedIn} approved={!!context.viewer?.approved} reviewer={!!context.viewer?.reviewer}/>
      <div className="sidebar-spacer"/><div className="sidebar-message"><strong>From report to resolution</strong><p>Share an issue. Support your community. Follow the response.</p></div>
      <div className="account-summary"><Avatar name={context.viewer?.displayName??'Guest'} role={context.viewer?.role}/><div><strong>{context.viewer?.displayName??'Welcome, guest'}</strong><small>{context.viewer?.role??'Public community feed'}{context.viewer&&!context.viewer.approved?' · Approval pending':''}</small></div></div>
      {context.signedIn&&<form action={signOut} className="logout-form"><button type="submit" className="quiet-button"><LogOut size={16}/>Sign out</button></form>}
      <p className="prototype-note">Fictional demo · Not an emergency service. Use existing official channels for urgent help.</p>
    </aside>
    <main id="content" className="campus-main" tabIndex={-1}><div className="mobile-brand"><Link href="/"><Image src="/images/KBU_main_logo_4K.png" alt="KBU" width={28} height={28}/>CampusFix</Link>{context.viewer?.approved&&<Link href="/posts/new" className="icon-create" aria-label="Create post"><Plus size={21} aria-hidden="true"/></Link>}</div>{children}</main>
    <Suspense fallback={<aside className="context-sidebar" aria-label="Campus context loading"><p className="muted">Loading campus highlights…</p></aside>}><ContextSidebar/></Suspense>
    <Navigation mobile signedIn={context.signedIn} approved={!!context.viewer?.approved} reviewer={!!context.viewer?.reviewer}/>
  </div>;
}
