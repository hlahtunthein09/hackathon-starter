import { Feed } from '@/components/campusfix/feed';
import type { SearchParams } from '@/features/campusfix/discovery';
export const metadata={title:'Announcements | CampusFix'};
export default async function Page({searchParams}:{searchParams:Promise<SearchParams>}) {
 return <Feed mode="home" title="Announcements" params={{...await searchParams,type:'announcement'}} announcements/>;
}
