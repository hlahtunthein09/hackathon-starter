'use client';

import { useActionState, useEffect, useRef, type ReactNode } from 'react';
import type { ActionState } from '@/features/campusfix/actions';
import {Star,LoaderCircle} from 'lucide-react';
import Link from 'next/link';

export function ActionForm({ action, children, label, pressed,star=false,pendingLabel='Saving…',preserveValues=false }: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  children: ReactNode; label: string; pressed?: boolean;star?:boolean;pendingLabel?:string;preserveValues?:boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.error) errorRef.current?.focus(); }, [state]);
  // Keep controlled selections, native fields and attachment previews in sync after errors.
  return <form action={formAction} onReset={preserveValues ? event => event.preventDefault() : undefined} aria-label={label} aria-busy={pending} className="action-form">
    {children}
    <button type="submit" disabled={pending || state.uploadUnconfirmed} aria-pressed={pressed} className={star?'star-button':undefined}>{star&&(pending?<LoaderCircle size={18} className="pending-icon" aria-hidden="true"/>:<Star size={18} fill={pressed?'currentColor':'none'} strokeWidth={2.2} aria-hidden="true"/>)}{pending ? pendingLabel : label}</button>
    {state.error && <p ref={errorRef} tabIndex={-1} role="alert" className="form-error">{state.error}</p>}
    {state.registrationIncomplete && <Link className="text-action" href="/auth/complete-registration">Finish account registration</Link>}
    {state.uploadUnconfirmed && <a className="text-action" href="/my-posts">Check My Posts</a>}
    {state.success && <p role="status" className={star?'sr-only':'form-success'}>{state.success}</p>}
    <span role="status" className="sr-only">{pending ? pendingLabel : ''}</span>
  </form>;
}
