import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadMembership, accountAccess, type MembershipClient } from '../features/campusfix/membership.ts';

const active = { role: 'student', displayName: 'Fictional member', approved: true, reviewer: false };
function client(viewer: unknown, failure?: 'rpc' | 'throw'): MembershipClient {
  return {
    auth: { getClaims: async () => ({ data: { claims: { sub: 'fictional' } }, error: null }) },
    rpc: async () => {
      if (failure === 'throw') throw Error('private transport details');
      return { data: viewer, error: failure === 'rpc' ? { code: 'PGRST000' } : null };
    },
  };
}

test('legacy inactive membership is not confused with a registration waiting for completion', async () => {
  const context = await loadMembership(client({ ...active, approved: false }));
  const state = accountAccess(context);
  assert.equal(state.state, 'inactive');
  assert.equal(state.href, null);
  assert.doesNotMatch(state.description, /awaiting|approval|finish registration/i);
});

test('pending registration offers completion rather than asking for operator approval', async () => {
  const state = accountAccess(await loadMembership(client({ ...active, approved: false, registrationPending: true })));
  assert.equal(state.state, 'incomplete');
  assert.equal(state.href, '/auth/complete-registration');
  assert.doesNotMatch(state.description, /approval/i);
});

test('missing, malformed, failed and thrown viewer reads preserve verified sign-in and show unavailable', async () => {
  for (const [viewer, failure] of [[null, undefined], [{ ...active, approved: 'yes' }, undefined], [active, 'rpc'], [active, 'throw']] as const) {
    const context = await loadMembership(client(viewer, failure));
    assert.equal(context.signedIn, true);
    assert.equal(context.viewer, null);
    assert.ok(context.error);
    assert.equal(accountAccess(context).state, 'unavailable');
    assert.equal(JSON.stringify(context).includes('private transport'), false);
  }
});

test('absent session is guest, but a session service failure is unavailable', async () => {
  const c = client(active);
  let viewerReads = 0;
  c.rpc = async () => { viewerReads++; return { data: active, error: null }; };
  c.auth.getClaims = async () => ({ data: null, error: { name: 'AuthSessionMissingError' } });
  assert.equal(accountAccess(await loadMembership(c)).state, 'guest');
  assert.equal(viewerReads, 0, 'Membership must not be queried without verified claims');
  c.auth.getClaims = async () => { throw Error('network unavailable'); };
  assert.equal(accountAccess(await loadMembership(c)).state, 'unavailable');
  assert.equal(viewerReads, 0);
});

test('active membership stays active without granting reviewer or role privileges', async () => {
  const context = await loadMembership(client(active));
  assert.equal(accountAccess(context).state, 'active');
  assert.equal(context.viewer?.reviewer, false);
  assert.equal(context.viewer?.role, 'student');
});
