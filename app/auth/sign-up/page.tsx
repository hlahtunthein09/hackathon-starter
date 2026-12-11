import Link from 'next/link';
import { SignUpForm } from '@/components/campusfix/sign-up-form';
import { getContext } from '@/features/campusfix/data';
import { redirect } from 'next/navigation';
export const metadata = { title: 'Create an account | KBU CampusFix' };
export default async function Page() {
  const { viewer, signedIn } = await getContext();
  if (signedIn) redirect(viewer?.registrationPending ? '/auth/complete-registration' : '/account');
  return <>
    <h1>Join your campus community</h1>
    <p className="auth-intro">Create an account for the controlled demo. Use a fictional display name.</p>
    <SignUpForm/>
    <p className="auth-switch">Already have an account? <Link href="/auth/login">Sign in</Link></p>
    <div className="auth-guidance"><strong>Controlled demo access</strong><p>Roles and responsibilities are self-declared, not institutionally verified. Independent review access remains separate.</p></div>
  </>;
}
