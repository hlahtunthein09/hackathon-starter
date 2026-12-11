import Link from 'next/link';
import { Shell } from '@/components/campusfix/shell';
import { getContext } from '@/features/campusfix/data';
import { signOut } from '@/features/campusfix/actions';
export const metadata = { title: 'My account | KBU CampusFix' };
export default async function Page() {
  const { viewer, signedIn, error } = await getContext();
  return <Shell><h1>My account</h1>{error && <p role="alert">{error}</p>}{viewer ? <><p>{viewer.displayName} · {viewer.role}</p><p>{viewer.approved ? 'Approved for this controlled demo.' : 'Awaiting operator approval. Posting is disabled.'}</p><p>Reviewer: {viewer.reviewer ? 'Assigned independent review capability' : 'Not assigned'}</p></> : <p>{signedIn ? 'Your demo membership is not ready yet.' : <Link href="/auth/login">Sign in to continue.</Link>}</p>}<p>Ask the operator to correct your demo display name or role. Account metadata cannot grant privileges.</p>{signedIn&&<form action={signOut}><button type="submit">Sign out</button></form>}</Shell>;
}
