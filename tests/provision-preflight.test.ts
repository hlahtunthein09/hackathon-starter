import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withProvisioningSchema } from '../scripts/provision-preflight.mjs';
import { spawnSync } from 'node:child_process';

test('old or unavailable schema prevents the entire provisioning phase from starting', async () => {
  for (const result of [{ data: null, error: { code: 'PGRST202' } }, { data: false, error: null }, { data: 'true', error: null }]) {
    let mutations = 0;
    await assert.rejects(() => withProvisioningSchema({ rpc: async () => result }, async () => { mutations++; }), /schema/i);
    assert.equal(mutations, 0, 'No key retrieval, actor creation or approval phase may begin');
  }
});

test('preflight transport exceptions block provisioning without exposing raw errors', async () => {
  let mutations = 0;
  await assert.rejects(() => withProvisioningSchema({ rpc: async () => { throw Error('sensitive transport details'); } }, async () => { mutations++; }), error => {
    assert.ok(error instanceof Error);
    assert.doesNotMatch(error.message, /sensitive transport/);
    return true;
  });
  assert.equal(mutations, 0);
});

test('ready schema permits provisioning exactly once, after the readiness response', async () => {
  const calls: string[] = [];
  await withProvisioningSchema({ rpc: async name => { calls.push(name); return { data: true, error: null }; } }, async () => { calls.push('provision'); });
  assert.deepEqual(calls, ['campusfix_responsibilities_ready', 'provision']);
});

test('actual provisioning entry point stops before secret retrieval or Auth writes on old schema', () => {
  // Execute the unchanged entry point with network-capable dependencies replaced locally.
  const cli = `export function execFileSync(_file,args) {
    console.log('CLI:'+args.slice(0,2).join(' '));
    if(args[0]==='whoami') return JSON.stringify({email:'hlahtuntheinbatman12@gmail.com'});
    if(args[0]==='projects' && args[1]==='list') return JSON.stringify([{ref:'hzjxeltklxfbgdlkspqz',name:'hackathon',linked:true}]);
    throw Error('Privileged CLI operation reached');
  }`;
  const sdk = `export function createClient() { return {
    rpc: async name => {console.log('RPC:'+name);return {data:null,error:{code:'PGRST202'}};},
    auth: {admin: {createUser: async () => {console.log('AUTH_WRITE');throw Error('Auth write reached');}}}
  };}`;
  const harness = `import {registerHooks} from 'node:module';
    const mocks=${JSON.stringify({ 'node:child_process': cli, '@supabase/supabase-js': sdk })};
    registerHooks({resolve(specifier,context,next){return specifier in mocks ? {url:'data:text/javascript,'+encodeURIComponent(mocks[specifier]),shortCircuit:true} : next(specifier,context);}});
    process.argv.push('--authorized');
    await import(${JSON.stringify(new URL('../scripts/provision-demo.mjs', import.meta.url).href)});`;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', harness], {
    encoding: 'utf8', timeout: 10000,
    env: { ...process.env, NODE_OPTIONS: '', NEXT_PUBLIC_SUPABASE_URL: 'https://hzjxeltklxfbgdlkspqz.supabase.co', NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_local_audit_only' },
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /required registration schema is unavailable/);
  assert.match(result.stdout, /RPC:campusfix_responsibilities_ready/);
  assert.doesNotMatch(result.stdout, /api-keys|AUTH_WRITE|db query/);
});
