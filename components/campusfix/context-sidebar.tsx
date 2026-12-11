import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Star, Zap, Wifi, Droplets, Armchair, Megaphone } from 'lucide-react';
import { getDiscovery } from '@/features/campusfix/data';
import { discoveryInput } from '@/features/campusfix/discovery';
export async function ContextSidebar() {
 const [supported,announcements]=await Promise.all([
 getDiscovery('home',discoveryInput.parse({type:'issue',status:'open',sort:'supported'})),
 getDiscovery('home',discoveryInput.parse({type:'announcement'})),
 ]);
 return <aside className="context-sidebar" aria-label="Campus community context">
 <section className="campus-photo"><Image src="/images/KBU_building_from_romklao_street_pov_1.jpg" alt="Kasem Bundit University campus buildings surrounded by trees" width={1280} height={720} sizes="300px" loading="eager"/><div><h2>Life at KBU</h2><p>Shared spaces. Campus conversations. A community that follows through.</p></div></section>
 <section className="context-section"><header><h2>Most supported</h2><Link href="/?sort=supported&type=issue&status=open" aria-label="See all most supported open issues"><ArrowUpRight size={18}/></Link></header><p className="context-caption">Open issues, supported by members</p>
 {supported.error?<p className="muted">Unable to load issues.</p>:supported.posts.length?supported.posts.slice(0,3).map(post=><Link className="context-story" key={post.id} href={`/posts/${post.id}`}><span>{post.title}<small>{post.category}</small></span><strong><Star size={14} fill="currentColor"/>{post.starCount}</strong></Link>):<p className="muted">No open issues yet.</p>}</section>
 <section className="context-section"><header><h2>Explore categories</h2></header>{[
 ['dorm-electrical','Electrical & appliances',Zap],['uni-it','IT & internet',Wifi],['dorm-water','Water & plumbing',Droplets],['dorm-furniture','Furniture & facilities',Armchair]
 ].map(([id,label,Icon])=>{const Mark=Icon as typeof Zap;return <Link className="category-link" key={String(id)} href={`/?category=${id}`}><span><Mark size={19} strokeWidth={1.8} aria-hidden="true"/></span>{String(label)}<ArrowUpRight size={15} aria-hidden="true"/></Link>;})}</section>
 <section className="context-section"><header><h2>Campus notices</h2><Megaphone size={18} aria-hidden="true"/></header>{announcements.error ? <p className="muted">Unable to load announcements.</p> : announcements.posts.length ? announcements.posts.slice(0,2).map(post=><Link className="context-story" key={post.id} href={`/posts/${post.id}`}><span>{post.title}<small>{post.authorLabel}</small></span></Link>) : <p className="muted">No public announcements yet.</p>}</section>
 <p className="context-footnote">Fictional community demo. CampusFix is not an official university channel.</p>
 </aside>;
}
