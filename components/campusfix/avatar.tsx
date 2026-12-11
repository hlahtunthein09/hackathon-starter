import Image from 'next/image';
import { demoAvatar } from '@/features/campusfix/demo-presentation';

export function Avatar({ name, role }: { name: string; role?: string }) {
  const src = demoAvatar(name, role);
  return <span className={`avatar ${name.startsWith('Anonymous') ? 'anonymous-avatar' : ''}`} aria-hidden="true">
    {src ? <Image src={src} alt="" width={40} height={40} sizes="40px" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}/> : Array.from(name.trim()).slice(0, 2).join('').toUpperCase()}
  </span>;
}
