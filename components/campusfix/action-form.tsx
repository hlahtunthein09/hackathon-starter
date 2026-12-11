'use client';

import { useActionState, useEffect, useRef, type ReactNode } from 'react';
import type { ActionState } from '@/features/campusfix/actions';
import {Star,LoaderCircle} from 'lucide-react';

export function ActionForm({ action, children, label, pressed,star=false,pendingLabel='Saving…' }: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  children: ReactNode; label: string; pressed?: boolean;star?:boolean;pendingLabel?:string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.error) errorRef.current?.focus(); }, [state]);
  return <form action={formAction} aria-label={label} aria-busy={pending} className="action-form">
    {children}
    <button type="submit" disabled={pending} aria-pressed={pressed} className={star?'star-button':undefined}>{star&&(pending?<LoaderCircle size={18} className="pending-icon" aria-hidden="true"/>:<Star size={18} fill={pressed?'currentColor':'none'} strokeWidth={2.2} aria-hidden="true"/>)}{pending ? pendingLabel : label}</button>
    {state.error && <p ref={errorRef} tabIndex={-1} role="alert" className="form-error">{state.error}</p>}
    {state.success && <p role="status" className={star?'sr-only':'form-success'}>{state.success}</p>}
    <span role="status" className="sr-only">{pending ? pendingLabel : ''}</span>
  </form>;
}
