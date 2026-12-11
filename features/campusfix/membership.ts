import { viewerSchema, type Viewer } from './contracts.ts';

export type MembershipContext = { signedIn: boolean; viewer: Viewer | null; error: string | null };
export type MembershipClient = {
  auth: { getClaims(): PromiseLike<{ data: { claims: { sub: string } } | null; error: unknown }> };
  rpc(name: 'campusfix_viewer'): PromiseLike<{ data: unknown; error: unknown }>;
};

export async function loadMembership(client: MembershipClient): Promise<MembershipContext> {
  let signedIn = false;
  try {
    const claims = await client.auth.getClaims();
    if (claims.error) {
      if (typeof claims.error === 'object' && 'name' in claims.error && claims.error.name === 'AuthSessionMissingError') {
        return { signedIn: false, viewer: null, error: null };
      }
      return { signedIn: false, viewer: null, error: 'Your session could not be checked. Please try again.' };
    }
    if (!claims.data?.claims.sub) return { signedIn: false, viewer: null, error: null };
    signedIn = true;
    const result = await client.rpc('campusfix_viewer');
    const viewer = viewerSchema.safeParse(result.data);
    if (result.error || !viewer.success) return { signedIn, viewer: null, error: 'Your account access could not be loaded. Please try again.' };
    return { signedIn, viewer: viewer.data, error: null };
  } catch {
    // A failed membership read must not erase an already verified session.
    return { signedIn, viewer: null, error: 'Your account access could not be loaded. Please try again.' };
  }
}

type AccessState = 'guest' | 'active' | 'incomplete' | 'inactive' | 'unavailable';
export function accountAccess(context: MembershipContext): {
  state: AccessState; title: string; description: string; href: string | null; actionLabel: string | null;
} {
  if (context.error || (context.signedIn && !context.viewer)) return {
    state: 'unavailable', title: 'Account access unavailable',
    description: 'Your account access could not be checked. Please try again.', href: '/account', actionLabel: 'Retry account check',
  };
  if (!context.signedIn) return {
    state: 'guest', title: 'Sign in to take part',
    description: 'Browse public posts, or sign in to report and support issues.', href: '/auth/login', actionLabel: 'Sign in',
  };
  if (context.viewer?.registrationPending) return {
    state: 'incomplete', title: 'Finish your registration',
    description: 'Complete your role, ID and responsibility details to take part.', href: '/auth/complete-registration', actionLabel: 'Finish registration',
  };
  if (!context.viewer?.approved) return {
    state: 'inactive', title: 'Membership inactive',
    description: 'Public browsing is available. Contact the project maintainer to check this account.', href: null, actionLabel: null,
  };
  return { state: 'active', title: 'Active membership', description: 'You can post and support reports.', href: null, actionLabel: null };
}
