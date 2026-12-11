import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ActionForm } from '@/components/campusfix/action-form';
import { RegistrationFields } from '@/components/campusfix/registration-fields';
import { completeRegistration, signOut } from '@/features/campusfix/actions';
import { getContext } from '@/features/campusfix/data';

export const metadata = { title: 'Finish registration | KBU CampusFix' };

export default async function Page() {
  const { viewer, signedIn, error } = await getContext();
  if (!signedIn && !error) redirect('/auth/login');
  if (viewer && !viewer.registrationPending) redirect(viewer.approved ? '/relevant' : '/account');
  return <>
    <h1>Finish your registration</h1>
    {error || !viewer ? <>
      <p role="alert" className="form-error">{error ?? 'Your membership is unavailable. Please try again.'}</p>
      <Link className="text-action" href="/auth/complete-registration">Retry</Link>
    </> : <>
      <p className="auth-intro">Your account is created. Complete your community registration to take part.</p>
      <ActionForm action={completeRegistration} label="Complete registration" pendingLabel="Completing registration..." preserveValues>
        <RegistrationFields/>
      </ActionForm>
    </>}
    {signedIn && <form action={signOut} className="auth-switch"><button type="submit">Sign out</button></form>}
  </>;
}
