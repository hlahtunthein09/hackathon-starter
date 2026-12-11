import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <div className="auth-layout">
    <header className="auth-header"><Link href="/" className="wordmark"><Image src="/images/KBU_main_logo_4K.png" alt="KBU" width={40} height={40}/><span>CampusFix</span></Link><Link href="/" className="back-to-feed"><ArrowLeft size={17} aria-hidden="true"/>Back to feed</Link></header>
    <main className="auth-main">
      <div className="auth-story"><Image src="/images/KBU_building_from_romklao_street_pov_1.jpg" alt="Kasem Bundit University campus" width={1280} height={720} sizes="(max-width:740px) 100vw, 50vw" loading="eager"/><div><h2>A campus we care for, together.</h2><p>Report an issue, support your community and follow the response.</p><span>Kasem Bundit University</span></div></div>
      <div className="auth-panel">{children}</div>
    </main>
    <footer className="auth-footer">Fictional community demo · Not an official university or emergency channel</footer>
  </div>;
}
