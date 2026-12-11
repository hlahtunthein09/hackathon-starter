'use client';

import { useState } from 'react';
import { ActionForm } from './action-form';
import { RegistrationFields } from './registration-fields';
import { authenticate } from '@/features/campusfix/actions';

export function SignUpForm() {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  return <ActionForm action={authenticate} label="Create account" pendingLabel="Creating account..." preserveValues>
    <input type="hidden" name="mode" value="signup"/>
    <label htmlFor="signup-name">Demo display name<input id="signup-name" name="displayName" autoComplete="nickname" required minLength={1} maxLength={60} value={displayName} onChange={event => setDisplayName(event.target.value)}/></label>
    <RegistrationFields/>
    <label htmlFor="signup-email">Email<input id="signup-email" type="email" name="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={254} value={email} onChange={event => setEmail(event.target.value)}/></label>
    <div className="auth-field">
      <label htmlFor="signup-password">Password<input id="signup-password" type="password" name="password" autoComplete="new-password" required minLength={8} maxLength={128} aria-describedby="password-guidance" value={password} onChange={event => setPassword(event.target.value)}/></label>
      <p className="field-hint" id="password-guidance">Use 8-128 characters.</p>
    </div>
  </ActionForm>;
}
