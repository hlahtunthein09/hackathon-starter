import { Search, SlidersHorizontal } from 'lucide-react';
import { categories } from '@/features/campusfix/contracts';
import type { DiscoveryFilters } from '@/features/campusfix/discovery';
export function DiscoveryForm({filters,path}:{filters:DiscoveryFilters;path:string}) {
 return <form action={path} method="get" className="discovery-form" aria-label="Search and filter posts"><div className="feed-search"><Search size={19} aria-hidden="true"/><label className="sr-only" htmlFor="search-posts">Search posts</label><input id="search-posts" name="q" defaultValue={filters.q} placeholder="Search your campus community" maxLength={100}/><button type="submit">Search</button></div>
 <details className="filter-disclosure" open><summary><SlidersHorizontal size={16}/>Filter & sort</summary><div className="filter-row">
 <label><span>Group</span><select name="group" defaultValue={filters.group}><option value="">All groups</option><option>Dormitory</option><option>University</option></select></label>
 <label><span>Category</span><select name="category" defaultValue={filters.category}><option value="">All categories</option>{categories.map(c=><option key={c[0]} value={c[0]}>{c[1]} · {c[2]}</option>)}</select></label>
 <label><span>Status</span><select name="status" defaultValue={filters.status}><option value="">All statuses</option><option value="open">Open</option><option value="in_progress">In Progress</option><option value="resolved">Resolved</option></select></label>
 {path!=='/announcements'&&<><label><span>Priority</span><select name="priority" defaultValue={filters.priority}><option value="">All priorities</option><option value="low">Low Priority</option><option value="medium">Medium Priority</option><option value="high">High Priority</option></select></label><label><span>Type</span><select name="type" defaultValue={filters.type}><option value="">All posts</option><option value="issue">Issues</option><option value="announcement">Announcements</option></select></label></>}
 <label><span>Sort</span><select name="sort" defaultValue={filters.sort}><option value="latest">Latest</option><option value="supported">Most supported</option>{path!=='/announcements'&&<option value="priority">Highest Priority</option>}</select></label>
 <button type="submit" className="filter-apply">Apply</button>
 </div></details></form>;
}
