import { Feed, feedOffset } from '@/components/campusfix/feed';
export const metadata = { title: 'Relevant Feed | KBU CampusFix' };
export default async function Page({ searchParams }: { searchParams: Promise<{ offset?: string }> }) {
  return <Feed mode="relevant" title="Relevant Feed" offset={feedOffset((await searchParams).offset)} />;
}
