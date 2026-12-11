import Link from 'next/link';
import { getContext } from '@/features/campusfix/data';
import { signOut } from '@/features/campusfix/actions';
export const metadata = { title: 'My account | KBU CampusFix' };
export default async function Page() {
  const { viewer, signedIn, error } = await getContext();
  return <><h1>My account</h1><section className="form-panel">{error && <p role="alert" className="form-error">{error}</p>}{viewer ? <><p className="form-intro">Your community identity and participation access.</p><dl className="account-details"><div><dt>Display name</dt><dd>{viewer.displayName}</dd></div><div><dt>Community role</dt><dd className="capitalize">{viewer.role}</dd></div><div><dt>Participation</dt><dd>{viewer.approved ? 'Approved to post and support reports in this demo.' : 'Awaiting operator approval. You can browse public posts now.'}</dd></div><div><dt>Independent review</dt><dd>{viewer.reviewer ? <Link className="text-action" href="/moderation">Open your review queue</Link> : 'Not assigned to your account.'}</dd></div></dl></> : <p>{signedIn ? 'Your demo membership is not ready yet.' : <Link className="button" href="/auth/login">Sign in to continue</Link>}</p>}<p className="muted">Ask the demo operator to correct your display name or community role. Roles and posting access are assigned by the operator.</p>{signedIn&&<form action={signOut}><button type="submit">Sign out</button></form>}</section></>;
}
