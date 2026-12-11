import Link from 'next/link';
import { ActionForm } from '@/components/campusfix/action-form';
import { authenticate } from '@/features/campusfix/actions';
export const metadata = { title: 'Sign in | KBU CampusFix' };
export default function Page() {
  return <><h1>Sign in to CampusFix</h1><p className="auth-intro">Follow your reports and take part in your campus community.</p><ActionForm action={authenticate} label="Sign in"><input type="hidden" name="mode" value="login"/><label htmlFor="login-email">Email<input id="login-email" type="email" name="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={254}/></label><label htmlFor="login-password">Password<input id="login-password" type="password" name="password" autoComplete="current-password" required minLength={8} maxLength={128}/></label></ActionForm><p className="auth-switch">New here? <Link href="/auth/sign-up">Create a student account</Link></p><div className="auth-guidance"><strong>Taking part in the demo</strong><p>Use a synthetic demo account. Posting and supporting reports require operator approval. Teacher, staff and office access is assigned by the operator.</p></div></>;
}
