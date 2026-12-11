import { Feed } from '@/components/campusfix/feed';
import type { SearchParams } from '@/features/campusfix/discovery';
export default async function Home({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <Feed mode="home" title="Home Feed" params={await searchParams} />;
}
