import Link from 'next/link';
import type { PostCard as Card } from '@/features/campusfix/contracts';
import { discoveryInput } from '@/features/campusfix/discovery';
import { DiscoveryForm } from './discovery-form';
import { Navigation } from './navigation';
import { PostCard } from './post-card';
import { Composer } from './composer';
import { PriorityField } from './priority-field';
import { AccountAccessNotice } from './account-access-notice';
import { accountAccess, type MembershipContext } from '@/features/campusfix/membership';

const base: Card = {
  id: '00000000-0000-4000-8000-000000000001', type: 'issue',
  title: 'A reading light needs attention in the shared study area',
  body: 'The light beside the shared study table keeps flickering. Please check it before evening study time.',
  category: 'Electrical & appliances', location: 'Demo Dorm A', authorLabel: 'Jo', role: 'student',
  priority: 'medium', status: 'open', moderation: 'published', visibility: 'public',
  createdAt: '2026-12-11T08:00:00Z', starCount: 1, viewerHasStar: false, allowedActions: [],
  categoryId: 'dorm-electrical', locationId: 'demo-dorm-a', version: 0, editedAt: null,
  withdrawn: false, image: null, response: null,
};

function fixtures(worst: boolean): Card[] {
  if (!worst) return [base];
  const description = 'The shared study area needs attention before evening classes. กรุณาตรวจสอบพื้นที่ส่วนกลาง ကျောင်းဝင်းအတွင်း ပြုပြင်ရန် လိုအပ်ပါသည်။ ';
  return [
    { ...base, authorLabel: 'Aleksandra Wiśniewska-Kowalczyk Montgomery',
      title: 'Please inspect the classroom projector and shared study lights before the next evening class begins tomorrow.'.slice(0, 100),
      body: description.repeat(20).slice(0, 1500), starCount: 1284, priority: 'high', status: 'in_progress',
      response: { authorLabel: 'Demo Facilities and Classroom Support Team', role: 'staff', body: 'We have acknowledged the report and are checking the shared study area. Thank you for describing the location clearly.', createdAt: '2026-12-11T08:15:00Z' } },
    { ...base, id: '00000000-0000-4000-8000-000000000002', authorLabel: 'Anonymous Student',
      title: 'ตรวจสอบพื้นที่ส่วนกลาง — ကျောင်းဝင်းအတွင်း အလင်းရောင်', location: null, locationId: null,
      body: 'Please check the shared space. Reference: https://example.test/campus/shared-study-area/evening-maintenance-report-and-accessibility-check',
      priority: 'low', starCount: 0, status: 'resolved',
      image: { src: '/images/Damaged_Wardrobe_in_Cluttered_Room.png', width: 1086, height: 1448, alt: 'Illustrative tall wardrobe report fixture' } },
    { ...base, id: '00000000-0000-4000-8000-000000000003', authorLabel: 'J',
      title: 'Classroom projection needs a clearer image',
      image: { src: '/images/Empty_Classroom_with_Glitching_Projection.png', width: 1672, height: 941, alt: 'Illustrative wide classroom report fixture' } },
    { ...base, id: '00000000-0000-4000-8000-000000000004', title: 'Private academic feedback fixture',
      visibility: 'confidential', moderation: 'pending', location: null, locationId: null },
    { ...base, id: '00000000-0000-4000-8000-000000000005', title: 'Public-intent feedback awaiting review', moderation: 'pending' },
    { ...base, id: '00000000-0000-4000-8000-000000000006', title: 'Withdrawn report retained for its author', withdrawn: true },
    { ...base, id: '00000000-0000-4000-8000-000000000007', type: 'announcement',
      title: 'Shared study areas: arrangements for evening classes', authorLabel: 'Demo Student Services', role: 'office',
      category: 'Administrative', categoryId: null, status: null, priority: null, location: null, locationId: null, starCount: 0 },
  ];
}

export function UiCheck({ state, persona }: { state: string; persona: string }) {
  if (state === 'access') {
    const viewer = { role: 'student' as const, displayName: 'Fictional member', approved: true, reviewer: false, registrationPending: false };
    const contexts: MembershipContext[] = [
      { signedIn: false, viewer: null, error: null },
      { signedIn: true, viewer, error: null },
      { signedIn: true, viewer: { ...viewer, approved: false, registrationPending: true }, error: null },
      { signedIn: true, viewer: { ...viewer, approved: false }, error: null },
      { signedIn: true, viewer: null, error: 'Simulated membership read failure' },
    ];
    return <main className="auth-layout"><h1>Local account-state checks</h1><p>Fictional state fixtures. No account or permission changes.</p>
      {contexts.map(context => { const access = accountAccess(context); return <section key={access.state} data-account-state={access.state}>
        <h2>{access.title}</h2>{access.state === 'active' ? <p>{access.description}</p> : <AccountAccessNotice context={context}/>}
      </section>; })}<Link href="/ui-check">Back to fixtures</Link>
    </main>;
  }
  if (state === 'priority') return <main className="auth-layout"><h1>Local priority control check</h1><p>This form only reloads local fixtures. It cannot save a report.</p><form action="/ui-check"><input type="hidden" name="state" value="priority"/><PriorityField value={persona === 'owner' ? 'high' : 'medium'}/></form><Link href="/ui-check">Back to fixtures</Link></main>;
  const signedIn = persona !== 'guest';
  const role = persona === 'staff' ? 'staff' : 'student';
  const posts = state === 'empty' ? [] : fixtures(state === 'worst').map(post => {
    const allowedActions: Card['allowedActions'] = [];
    if (!post.withdrawn && post.type === 'issue' && post.visibility === 'public' && post.moderation === 'published' && signedIn) {
      allowedActions.push('star', 'flag');
      if (persona === 'staff' && post.status !== 'resolved') allowedActions.push('respond');
      if (persona === 'owner') allowedActions.push('edit', 'withdraw', post.status === 'resolved' ? 'reopen' : 'resolve');
    }
    if (persona === 'reviewer' && !post.withdrawn && post.moderation === 'pending') allowedActions.push('moderate');
    return { ...post, allowedActions, viewerHasStar: signedIn && post.starCount > 1 };
  });
  return <div className="campus-shell">
    <aside className="campus-sidebar"><Link href="/" className="wordmark">CampusFix</Link><Navigation signedIn={signedIn} approved={signedIn} reviewer={persona === 'reviewer'}/></aside>
    <main className="campus-main">
      <h1>Local UI check</h1>
      <p className="notice">Fictional local fixtures only. Write controls are disabled. This page never loads hosted reports and is unavailable in production.</p>
      <form action="/ui-check" className="advanced-fields" aria-label="Choose local fixtures">
        <label>Data<select name="state" defaultValue={state}><option value="demo">Demo data / One post</option><option value="worst">Worst case</option><option value="empty">Empty</option><option value="priority">Priority keyboard check</option></select></label>
        <label>Presentation<select name="persona" defaultValue={persona}>{['guest', 'member', 'owner', 'staff', 'reviewer'].map(value => <option key={value}>{value}</option>)}</select></label>
        <button type="submit">Show fixtures</button>
      </form>
      <fieldset disabled><legend className="sr-only">Read-only fixture controls</legend>
        <DiscoveryForm filters={discoveryInput.parse({})} path="/ui-check"/>
        {posts.length ? posts.map(post => <PostCard key={post.id} post={post} review={persona === 'reviewer'}/>) : <div className="empty-state"><h2>No matching posts</h2><p>Try a different search or broaden your filters.</p></div>}
        <h2>Report form</h2><Composer role={role}/>
      </fieldset>
    </main>
    <aside className="context-sidebar"><p className="muted">Inspect at 320, 390, 768, 1280, 1440 and 1920px, and at 200% zoom. These fixtures verify presentation, not permissions or persistence.</p></aside>
    <Navigation mobile signedIn={signedIn} approved={signedIn} reviewer={persona === 'reviewer'}/>
  </div>;
}
