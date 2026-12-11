import { AccountAccessNotice } from '@/components/campusfix/account-access-notice';
import { Composer } from '@/components/campusfix/composer';
import { getContext } from '@/features/campusfix/data';
export const metadata = { title: 'Create a post | KBU CampusFix' };
export default async function Page({searchParams}:{searchParams:Promise<{type?:string}>}) {
  const context = await getContext();
  const { viewer } = context;
  return <><h1>Create a post</h1>{viewer?.approved ? <Composer role={viewer.role} initialType={(await searchParams).type} /> : <AccountAccessNotice context={context}/>}</>;
}
