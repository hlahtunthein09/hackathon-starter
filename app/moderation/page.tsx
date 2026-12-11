import { Feed } from '@/components/campusfix/feed';
import type { SearchParams } from '@/features/campusfix/discovery';
export const metadata = { title: 'Review queue | KBU CampusFix' };
export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <Feed mode="review" title="Review queue" params={await searchParams} />;
}
