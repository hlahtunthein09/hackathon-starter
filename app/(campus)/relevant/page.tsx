import { Feed } from '@/components/campusfix/feed';
import type { SearchParams } from '@/features/campusfix/discovery';
export const metadata = { title: 'Relevant Feed | KBU CampusFix' };
export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <Feed mode="relevant" title="Relevant Feed" params={await searchParams} />;
}
