'use client';

import { useActionState, useEffect, useRef, type ReactNode } from 'react';
import type { ActionState } from '@/features/campusfix/actions';

export function ActionForm({ action, children, label, pressed }: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  children: ReactNode; label: string; pressed?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.error) errorRef.current?.focus(); }, [state]);
  return <form action={formAction} aria-label={label} className="action-form">
    {children}
    <button type="submit" disabled={pending} aria-pressed={pressed}>{pending ? 'Saving…' : label}</button>
    {state.error && <p ref={errorRef} tabIndex={-1} role="alert" className="form-error">{state.error}</p>}
    {state.success && <p role="status" className="form-success">{state.success}</p>}
  </form>;
}
