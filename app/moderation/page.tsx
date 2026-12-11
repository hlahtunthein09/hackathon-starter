import { Feed, feedOffset } from '@/components/campusfix/feed';
export const metadata = { title: 'Review queue | KBU CampusFix' };
export default async function Page({ searchParams }: { searchParams: Promise<{ offset?: string }> }) {
  return <Feed mode="review" title="Review queue" offset={feedOffset((await searchParams).offset)} />;
}
