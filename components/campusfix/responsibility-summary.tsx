import type { Viewer } from '@/features/campusfix/contracts';
import { locations } from '@/features/campusfix/contracts';
import { responsibilityLabel } from '@/features/campusfix/responsibilities';

export function ResponsibilitySummary({ viewer }: { viewer: Viewer }) {
  if (viewer.role === 'student') return null;
  return <div className="responsibility-summary">
    <h2>Your responsibilities</h2>
    {viewer.responsibilities === undefined ? <p>Responsibility details unavailable.</p> : viewer.responsibilities.length === 0 ? <p>No responsibility assigned. Contact the demo operator.</p> : <ul>
      {viewer.responsibilities.map(item => <li key={`${item.service}:${item.location ?? ''}`}>
        <strong>{responsibilityLabel(item.service)}</strong>
        <span>{item.location === null ? 'Campus-wide' : locations.find(location => location[0] === item.location)?.[1] ?? item.location}</span>
      </li>)}
    </ul>}
  </div>;
}
