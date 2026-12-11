'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { House, Compass, Megaphone, BookOpen, UserRound, ShieldCheck, Plus } from 'lucide-react';
export function Navigation({signedIn,approved,reviewer,mobile=false}:{signedIn:boolean;approved:boolean;reviewer:boolean;mobile?:boolean}) {
 const path=usePathname();
 const links=[{href:'/',label:'Home Feed',short:'Home',icon:House},{href:'/relevant',label:'Relevant Feed',short:'Relevant',icon:Compass},
 {href:'/announcements',label:'Announcements',short:'Notices',icon:Megaphone},
 {href:'/my-posts',label:'My Posts',short:'My posts',icon:BookOpen},{href:signedIn?'/account':'/auth/login',label:signedIn?'My account':'Sign in',short:signedIn?'Account':'Sign in',icon:UserRound},
 ...(reviewer?[{href:'/moderation',label:'Review queue',short:'Review',icon:ShieldCheck}]:[])];
 return <nav aria-label={mobile?'Mobile primary':'Primary'} className={mobile?'mobile-nav':'primary-nav'}>
 {links.filter(l=>signedIn||!['/relevant','/my-posts'].includes(l.href)).map(({href,label,short,icon:Icon})=><Link key={href} href={href} aria-label={label} aria-current={path===href?'page':undefined}><Icon size={21} strokeWidth={1.8} aria-hidden="true"/><span>{mobile?short:label}</span></Link>)}
 {!mobile&&approved&&<Link href="/posts/new" aria-current={path==='/posts/new'?'page':undefined} className="button create-button"><Plus size={21} aria-hidden="true"/>Create post</Link>}
 </nav>;
}
