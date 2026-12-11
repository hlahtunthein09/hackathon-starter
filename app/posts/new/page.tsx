import Link from 'next/link';
import { Shell } from '@/components/campusfix/shell';
import { Composer } from '@/components/campusfix/composer';
import { getContext } from '@/features/campusfix/data';
export const metadata = { title: 'Create a post | KBU CampusFix' };
export default async function Page({searchParams}:{searchParams:Promise<{type?:string}>}) {
  const { viewer } = await getContext();
  return <Shell><h1>Create a post</h1>{viewer?.approved ? <Composer role={viewer.role} initialType={(await searchParams).type} /> : <p className="notice">Sign in with an operator-approved demo account to post. <Link href="/auth/login">Sign in</Link></p>}</Shell>;
}
