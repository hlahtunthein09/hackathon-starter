import { Feed, feedOffset } from '@/components/campusfix/feed';
export default async function Home({ searchParams }: { searchParams: Promise<{ offset?: string }> }) {
  return <Feed mode="home" title="Home Feed" offset={feedOffset((await searchParams).offset)} />;
}
