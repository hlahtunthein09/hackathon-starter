import { registrationInput, registrationDetailsInput } from './contracts.ts';
import { loadMembership, accountAccess } from './membership.ts';

export type RegistrationResult = {
  error?: string;
  success?: string;
  registrationIncomplete?: boolean;
  destination?: '/' | '/account' | '/relevant' | '/auth/complete-registration';
};

export type RegistrationClient = {
  auth: {
    signUp(input: { email: string; password: string; options: { data: { display_name: string } } }): PromiseLike<{ data: { session: unknown }; error: unknown }>;
    getClaims(): PromiseLike<{ data: { claims: { sub: string } } | null; error: unknown }>;
  };
  rpc(name: 'campusfix_responsibilities_ready' | 'campusfix_viewer' | 'campusfix_complete_registration', args?: { p_role: string; p_registration_id: string; p_service: string; p_location: string }): PromiseLike<{ data: unknown; error: { code?: string } | null }>;
};

export async function registerAccount(client: RegistrationClient, input: unknown): Promise<RegistrationResult> {
  const parsed = registrationInput.safeParse(input);
  if (!parsed.success) return { error: 'Check your name, email, password, role, registration ID and responsibility.' };
  try {
    const ready = await client.rpc('campusfix_responsibilities_ready');
    if (ready.error || ready.data !== true) return { error: 'Role registration is not available on this server yet. Please try again later.' };
    const { email, password, displayName, role, registrationId, service, location } = parsed.data;
    const { data, error } = await client.auth.signUp({ email, password, options: { data: { display_name: displayName } } });
    if (error) return { error: 'Registration could not be completed. If you already registered, sign in to continue.' };
    if (!data.session) return { success: 'Check your email if confirmation is requested, then sign in to complete your role and ID registration.' };
    const result = await completeAccountRegistration(client, { role, registrationId, service, location });
    return result.error ? { ...result, registrationIncomplete: true } : result;
  } catch {
    return { error: 'Registration is unavailable. If your account was created, sign in to finish registration.' };
  }
}

export async function completeAccountRegistration(client: RegistrationClient, input: unknown): Promise<RegistrationResult> {
  const parsed = registrationDetailsInput.safeParse(input);
  if (!parsed.success) return { error: 'Choose a valid role, registration ID, responsibility and building where required.' };
  try {
    const claims = await client.auth.getClaims();
    if (claims.error || !claims.data?.claims.sub) return { error: 'Sign in to finish registration.' };
    const result = await client.rpc('campusfix_complete_registration', { p_role: parsed.data.role, p_registration_id: parsed.data.registrationId, p_service: parsed.data.service, p_location: parsed.data.location });
    if (result.error?.code === '23505') return { error: 'That ID is already registered for this role. Check the ID or contact the demo operator.' };
    if (result.error?.code === '42501') return { error: 'This account cannot change its registration. Contact the demo operator.' };
    if (result.error || result.data !== true) return { error: 'Registration could not be completed. Please retry or contact the demo operator.' };
    return { destination: '/relevant' };
  } catch {
    return { error: 'Registration could not be confirmed. Retry completion; your account has not been recreated.' };
  }
}

export async function loginDestination(client: RegistrationClient): Promise<RegistrationResult> {
  const context = await loadMembership(client);
  if (context.error) return { error: context.error };
  if (!context.signedIn) return { error: 'Your session could not be verified. Please sign in again.' };
  const access = accountAccess(context);
  return { destination: access.state === 'incomplete' ? '/auth/complete-registration' : access.state === 'active' ? '/' : '/account' };
}
