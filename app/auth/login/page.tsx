import Link from 'next/link';
import { Shell } from '@/components/campusfix/shell';
import { ActionForm } from '@/components/campusfix/action-form';
import { authenticate } from '@/features/campusfix/actions';
export const metadata = { title: 'Sign in | KBU CampusFix' };
export default function Page() {
  return <Shell><h1>Sign in</h1><p>Use your synthetic demo account. Roles and service assignments come from the demo operator.</p><ActionForm action={authenticate} label="Sign in"><input type="hidden" name="mode" value="login" /><label>Email<input type="email" name="email" autoComplete="username" required maxLength={254} /></label><label>Password<input type="password" name="password" autoComplete="current-password" required minLength={8} maxLength={128} /></label></ActionForm><p><Link href="/auth/sign-up">Register for the controlled demo</Link></p></Shell>;
}
