import { Feed, feedOffset } from '@/components/campusfix/feed';
export const metadata = { title: 'My Posts | KBU CampusFix' };
export default async function Page({ searchParams }: { searchParams: Promise<{ offset?: string }> }) {
  return <Feed mode="mine" title="My Posts" offset={feedOffset((await searchParams).offset)} />;
}
