import Link from 'next/link';
import { Search, ChevronDown } from 'lucide-react';
import { categories } from '@/features/campusfix/contracts';
import type { DiscoveryFilters } from '@/features/campusfix/discovery';

export function DiscoveryForm({ filters, path }: { filters: DiscoveryFilters; path: string }) {
  const announcements = path === '/announcements';
  const advancedCount = [filters.q, filters.group, filters.status, ...(!announcements ? [filters.priority, filters.type] : [])].filter(Boolean).length;
  const filtered = advancedCount > 0 || !!filters.category || filters.sort !== 'latest';
  return <search>
    <form action={path} method="get" className="discovery-form" aria-label="Search and filter posts">
      <div className="primary-filters">
        <label htmlFor="filter-category">Category<select id="filter-category" name="category" defaultValue={filters.category}><option value="">All categories</option>{['Dormitory', 'University'].map(group => <optgroup label={group} key={group}>{categories.filter(c => c[1] === group).map(c => <option key={c[0]} value={c[0]}>{c[2]}</option>)}</optgroup>)}</select></label>
        <label htmlFor="filter-sort">Sort<select id="filter-sort" name="sort" defaultValue={filters.sort}><option value="latest">Latest</option><option value="supported">Most supported</option>{!announcements && <option value="priority">Highest Priority</option>}</select></label>
        <button type="submit" className="filter-apply">Apply</button>
      </div>
      <div className="filter-footer">
        <details className="filter-disclosure">
          <summary><Search size={16} aria-hidden="true"/><span>Advanced filters{advancedCount > 0 && <strong> · {advancedCount} active</strong>}</span><ChevronDown size={16} className="disclosure-chevron" aria-hidden="true"/></summary>
          <div className="advanced-fields">
            <label htmlFor="search-posts" className="search-field">Search posts<input id="search-posts" name="q" type="search" defaultValue={filters.q} placeholder="Search titles and descriptions" maxLength={100}/></label>
            <label htmlFor="filter-group">Group<select id="filter-group" name="group" defaultValue={filters.group}><option value="">All groups</option><option>Dormitory</option><option>University</option></select></label>
            <label htmlFor="filter-status">Status<select id="filter-status" name="status" defaultValue={filters.status}><option value="">All statuses</option><option value="open">Open</option><option value="in_progress">In Progress</option><option value="resolved">Resolved</option></select></label>
            {!announcements && <><label htmlFor="filter-priority">Priority<select id="filter-priority" name="priority" defaultValue={filters.priority}><option value="">All priorities</option><option value="low">Low Priority</option><option value="medium">Medium Priority</option><option value="high">High Priority</option></select></label><label htmlFor="filter-type">Type<select id="filter-type" name="type" defaultValue={filters.type}><option value="">All posts</option><option value="issue">Issues</option><option value="announcement">Announcements</option></select></label></>}
            <button type="submit" className="filter-apply">Apply filters</button>
          </div>
        </details>
        {filtered && <Link className="filter-reset" href={path}>Reset</Link>}
      </div>
    </form>
  </search>;
}
