import type { ReactNode } from 'react';
import { Shell } from '@/components/campusfix/shell';

export default function CampusLayout({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>;
}
