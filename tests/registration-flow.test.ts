import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerAccount, completeAccountRegistration, loginDestination, type RegistrationClient } from '../features/campusfix/registration.ts';

const input = { email: 'fictional@example.invalid', password: 'synthetic-password', displayName: 'Demo Teacher', role: 'teacher' as const, registrationId: '000T-1' };
function fixture(options: { ready?: boolean; session?: boolean; claims?: boolean; pending?: boolean; approved?: boolean; legacy?: boolean; viewerError?: boolean; completionError?: string; throwCompletion?: boolean } = {}) {
  const calls: Array<{ name: string; args?: unknown }> = [];
  const client: RegistrationClient = {
    auth: {
      async signUp(args) { calls.push({ name: 'signup', args }); return { data: { session: options.session === false ? null : {} }, error: null }; },
      async getClaims() { return { data: options.claims === false ? null : { claims: { sub: 'actor-from-session' } }, error: null }; },
    },
    async rpc(name, args) {
      calls.push({ name, args });
      if (name === 'campusfix_responsibilities_ready') return { data: options.ready !== false, error: null };
      if (name === 'campusfix_viewer') return { data: { role: 'teacher', displayName: 'Demo', approved: options.approved ?? !options.pending, reviewer: false, ...(!options.legacy ? { registrationPending: !!options.pending } : {}) }, error: options.viewerError ? { code: 'PGRST000' } : null };
      if (options.throwCompletion) throw new Error('untrusted transport payload contains 000T-1');
      return { data: !options.completionError, error: options.completionError ? { code: options.completionError } : null };
    },
  };
  return { client, calls };
}

test('successful signup activates selected role privately before Relevant Feed', async () => {
  const { client, calls } = fixture();
  assert.deepEqual(await registerAccount(client, input), { destination: '/relevant' });
  const signup = calls.find(call => call.name === 'signup')!;
  assert.deepEqual(signup.args, { email: input.email, password: input.password, options: { data: { display_name: input.displayName } } });
  const completion = calls.find(call => call.name === 'campusfix_complete_registration')!;
  assert.deepEqual(completion.args, { p_role: 'teacher', p_registration_id: '000T-1', p_service: 'academic-office', p_location: '' });
});

test('schema readiness failure prevents creating a default-Student account', async () => {
  const { client, calls } = fixture({ ready: false });
  assert.ok((await registerAccount(client, input)).error);
  assert.equal(calls.some(call => call.name === 'signup'), false);
});

test('Staff signup forwards the chosen service and building only to completion', async () => {
  const { client, calls } = fixture();
  assert.deepEqual(await registerAccount(client, { ...input, role: 'staff', service: 'dorm-maintenance', location: 'demo-dorm-a' }), { destination: '/relevant' });
  assert.deepEqual(calls.find(call => call.name === 'campusfix_complete_registration')?.args, {
    p_role: 'staff', p_registration_id: input.registrationId, p_service: 'dorm-maintenance', p_location: 'demo-dorm-a',
  });
  assert.deepEqual(calls.find(call => call.name === 'signup')?.args, {
    email: input.email, password: input.password, options: { data: { display_name: input.displayName } },
  });
});

test('forged or missing Staff building scope is rejected before any Auth or RPC call', async () => {
  for (const location of ['', 'demo-learning']) {
    const { client, calls } = fixture();
    const result = await registerAccount(client, { ...input, role: 'staff', service: 'dorm-maintenance', location });
    assert.ok(result.error);
    assert.equal(result.destination, undefined);
    assert.equal(calls.length, 0);
  }
});

test('email confirmation path does not submit private ID without a session', async () => {
  const { client, calls } = fixture({ session: false });
  const result = await registerAccount(client, input);
  assert.match(result.success!, /sign in/i);
  assert.equal(result.destination, undefined);
  assert.equal(calls.some(call => call.name === 'campusfix_complete_registration'), false);
});

test('duplicate ID leaves signup incomplete and offers recovery, never a feed redirect', async () => {
  const { client } = fixture({ completionError: '23505' });
  const result = await registerAccount(client, input);
  assert.match(result.error!, /already registered/i);
  assert.equal(result.registrationIncomplete, true);
  assert.equal(result.destination, undefined);
  assert.equal(JSON.stringify(result).includes(input.registrationId), false);
});

test('lost completion response is resumable and never leaks raw errors', async () => {
  const { client } = fixture({ throwCompletion: true });
  const result = await registerAccount(client, input);
  assert.equal(result.registrationIncomplete, true);
  assert.equal(result.destination, undefined);
  assert.equal(JSON.stringify(result).includes(input.registrationId), false);
});

test('completion requires verified claims before RPC and validates input', async () => {
  const { client, calls } = fixture({ claims: false });
  assert.ok((await completeAccountRegistration(client, input)).error);
  assert.equal(calls.length, 0);
  assert.ok((await completeAccountRegistration(fixture().client, { role: 'admin', registrationId: 'x' })).error);
});

test('completion permission denial cannot be treated as successful enrollment', async () => {
  const { client } = fixture({ completionError: '42501' });
  const result = await completeAccountRegistration(client, input);
  assert.ok(result.error);
  assert.equal(result.destination, undefined);
});

test('login resumes pending registration while existing members keep Home', async () => {
  assert.deepEqual(await loginDestination(fixture({ pending: true }).client), { destination: '/auth/complete-registration' });
  assert.deepEqual(await loginDestination(fixture().client), { destination: '/' });
  assert.ok((await loginDestination(fixture({ claims: false }).client)).error);
});

test('legacy and inactive accounts go to Account without pretending activation succeeded', async () => {
  for (const legacy of [true, false]) {
    const { client, calls } = fixture({ approved: false, pending: false, legacy });
    assert.deepEqual(await loginDestination(client), { destination: '/account' });
    assert.deepEqual(calls.map(call => call.name), ['campusfix_viewer']);
  }
});

test('membership lookup failure cannot produce an active-login destination', async () => {
  const result = await loginDestination(fixture({ viewerError: true }).client);
  assert.ok(result.error);
  assert.equal(result.destination, undefined);
});

test('failed completion recovers on login and retry, without another signup', async () => {
  const failed = await registerAccount(fixture({ throwCompletion: true }).client, input);
  assert.equal(failed.registrationIncomplete, true);
  assert.deepEqual(await loginDestination(fixture({ pending: true }).client), { destination: '/auth/complete-registration' });
  const { client, calls } = fixture();
  assert.deepEqual(await completeAccountRegistration(client, input), { destination: '/relevant' });
  assert.deepEqual(calls.map(call => call.name), ['campusfix_complete_registration']);
});
