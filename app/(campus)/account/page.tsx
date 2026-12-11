import Link from 'next/link';
import { getContext } from '@/features/campusfix/data';
import { signOut } from '@/features/campusfix/actions';
import { redirect } from 'next/navigation';
import { ResponsibilitySummary } from '@/components/campusfix/responsibility-summary';
import { AccountAccessNotice } from '@/components/campusfix/account-access-notice';
import { accountAccess } from '@/features/campusfix/membership';
export const metadata = { title: 'My account | KBU CampusFix' };
export default async function Page() {
  const context = await getContext();
  const { viewer, signedIn } = context;
  const access = accountAccess(context);
  if (viewer?.registrationPending) redirect('/auth/complete-registration');
  return <><h1>My account</h1><section className="form-panel">
    {viewer ? <>
      <p className="form-intro">Your community identity and participation access.</p>
      <dl className="account-details">
        <div><dt>Display name</dt><dd>{viewer.displayName}</dd></div>
        <div><dt>Community role</dt><dd className="capitalize">{viewer.role}</dd></div>
        <div><dt>Participation</dt><dd>{access.title}. {access.description}</dd></div>
        <div><dt>Independent review</dt><dd>{viewer.reviewer ? <Link className="text-action" href="/moderation">Open your review queue</Link> : 'Not assigned to your account.'}</dd></div>
      </dl>
      <ResponsibilitySummary viewer={viewer}/>
    </> : <AccountAccessNotice context={context}/>}
    {viewer && <p className="muted">Contact the project maintainer to correct your display name, role or responsibility. Independent review access is assigned separately.</p>}
    {signedIn && <form action={signOut}><button type="submit">Sign out</button></form>}
  </section></>;
}
