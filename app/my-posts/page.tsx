import { Feed } from '@/components/campusfix/feed';
import type { SearchParams } from '@/features/campusfix/discovery';
export const metadata = { title: 'My Posts | KBU CampusFix' };
export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <Feed mode="mine" title="My Posts" params={await searchParams} />;
}
