import Link from 'next/link';
import { Shell } from '@/components/campusfix/shell';
import { ActionForm } from '@/components/campusfix/action-form';
import { authenticate } from '@/features/campusfix/actions';
export const metadata = { title: 'Register | KBU CampusFix' };
export default function Page() {
  return <Shell><h1>Register for the demo</h1><p>This creates a student account awaiting operator approval. Use a synthetic demo identity. Teacher, staff and office accounts require trusted provisioning.</p><p><Link href="/auth/login">Provisioned teacher, staff or office? Sign in.</Link></p><ActionForm action={authenticate} label="Register student account"><input type="hidden" name="mode" value="signup" /><label>Demo display name<input name="displayName" autoComplete="nickname" required minLength={1} maxLength={60} /></label><label>Email<input type="email" name="email" autoComplete="username" required maxLength={254} /></label><label>Password (8–128 characters)<input type="password" name="password" autoComplete="new-password" required minLength={8} maxLength={128} /></label></ActionForm></Shell>;
}
