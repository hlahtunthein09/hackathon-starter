// Regression audit: real uploader/decoder, simulated Storage/RPC failures, no network.
// Run: node --conditions=react-server --experimental-strip-types scripts/audit-image-upload.mjs
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import sharp from 'sharp';

const uploadUrl = new URL('../features/campusfix/image-upload.ts', import.meta.url).href;
const actionUrl = new URL('../features/campusfix/actions.ts', import.meta.url).href;
const boundaryMocks = {
  '@/lib/supabase/server': 'export async function createClient(){return globalThis.uploadAuditClient;}',
  'next/cache': 'export function revalidatePath(){}',
  'next/navigation': 'export function redirect(path){throw new Error("REDIRECT:"+path);}',
};
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL === actionUrl && specifier in boundaryMocks) return { url: 'data:text/javascript,' + encodeURIComponent(boundaryMocks[specifier]), shortCircuit: true };
    if (context.parentURL === actionUrl && specifier.startsWith('./')) return nextResolve(specifier + '.ts', context);
    // Next resolves this existing extensionless import; Node's TS runner needs the suffix.
    return nextResolve(context.parentURL === uploadUrl && specifier === './image-validation' ? './image-validation.ts' : specifier, context);
  },
});
const { uploadIssue } = await import(uploadUrl);
const file = new File([await sharp({ create: { width: 40, height: 30, channels: 3, background: 'red' } }).png().toBuffer()], 'fictional.png', { type: 'image/png' });
const previousSecret = process.env.CAMPUSFIX_UPLOAD_SECRET;
process.env.CAMPUSFIX_UPLOAD_SECRET = 'local-audit-only-not-an-infrastructure-secret';

function fixture({ loseFinish = false, finishThrows = false, uploadFails = false, cleanupThrows = false, cleanupFails = false, cleanupEmpty = false, withdrawFails = false, withdrawThrows = false, readback = 'match' } = {}) {
  const calls = [];
  let published = false;
  const client = {
    auth: { async getClaims() { calls.push('getClaims'); return { data: { claims: { sub: 'fictional-actor' } }, error: null }; } },
    async rpc(name) {
      calls.push(name);
      if (name === 'campusfix_viewer') return { data: { role: 'student', displayName: 'Fictional Member', approved: true, reviewer: false }, error: null };
      if (name === 'campusfix_create') return { data: '00000000-0000-4000-8000-000000000001', error: null };
      if (name === 'campusfix_create_with_image') return { data: { postId: '00000000-0000-4000-8000-000000000001', objectPath: '00000000-0000-4000-8000-000000000002.webp' }, error: null };
      if (name === 'campusfix_finish_image') {
        published = true;
        if (finishThrows) throw new Error('Simulated lost response after commit');
        return { data: null, error: loseFinish ? { message: 'Simulated lost response after commit' } : null };
      }
      if (name === 'campusfix_image_path') {
        if (readback === 'throw') throw new Error('Simulated read failure');
        return { data: readback === 'match' ? '00000000-0000-4000-8000-000000000002.webp' : readback === 'different' ? 'other.webp' : null, error: readback === 'error' ? { message: 'Simulated read error' } : null };
      }
      if (name === 'campusfix_withdraw') {
        if (withdrawThrows) throw new Error('Simulated withdrawal transport exception');
        if (withdrawFails) return { data: null, error: { message: 'Simulated withdrawal failure' } };
        published = false;
        return { data: null, error: null };
      }
      throw new Error(`Unexpected RPC ${name}`);
    },
    storage: {
      from(bucket) {
        assert.equal(bucket, 'campusfix-reports');
        return {
          async upload() { calls.push('upload'); return { error: uploadFails ? { message: 'Simulated upload failure' } : null }; },
          async remove() {
            calls.push('remove');
            if (cleanupThrows) throw new Error('Simulated cleanup transport exception');
            return { data: cleanupEmpty ? [] : [{ name: '00000000-0000-4000-8000-000000000002.webp' }], error: cleanupFails ? { message: 'Simulated private object cleanup denial' } : null };
          },
        };
      },
    },
  };
  return { client, calls, published: () => published };
}

try {
  const control = fixture();
  assert.equal(await uploadIssue(control.client, 'fictional-actor', {}, file), '00000000-0000-4000-8000-000000000001');
  assert.equal(control.published(), true);
  console.log('CONTROL: valid image reaches reservation, upload and finalization in the simulated service.');

  for (const failure of [{ loseFinish: true }, { finishThrows: true }]) {
    const lost = fixture(failure);
    assert.equal(await uploadIssue(lost.client, 'fictional-actor', {}, file), '00000000-0000-4000-8000-000000000001');
    assert.equal(lost.published(), true);
    assert.deepEqual(lost.calls, ['campusfix_create_with_image', 'upload', 'campusfix_finish_image', 'campusfix_image_path']);
  }
  console.log('PASS: lost finish responses recover confirmed publication without deleting or withdrawing it.');

  for (const readback of ['null', 'error', 'throw', 'different']) {
    const unknown = fixture({ loseFinish: true, readback });
    await assert.rejects(() => uploadIssue(unknown.client, 'fictional-actor', {}, file), error => {
      assert.equal(error.name, 'UploadOutcomeUncertainError');
      assert.match(error.message, /could not confirm.*My Posts/i);
      assert.doesNotMatch(error.message, /not published|try again/i);
      return true;
    });
    assert.equal(unknown.published(), true);
    assert.deepEqual(unknown.calls, ['campusfix_create_with_image', 'upload', 'campusfix_finish_image', 'campusfix_image_path']);
  }
  console.log('PASS: inconclusive readback never claims non-publication or destroys a potentially published report.');

  for (const failure of [{}, { cleanupThrows: true }, { cleanupFails: true }, { cleanupEmpty: true }, { withdrawFails: true }, { withdrawThrows: true }]) {
    const interrupted = fixture({ uploadFails: true, ...failure });
    await assert.rejects(() => uploadIssue(interrupted.client, 'fictional-actor', {}, file), error => {
      assert.match(error.message, /not published/i);
      assert.doesNotMatch(error.message, /Simulated/);
      if (failure.withdrawFails || failure.withdrawThrows) assert.match(error.message, /draft withdrawal could not be confirmed/i);
      else assert.match(error.message, /draft was withdrawn/i);
      if (failure.cleanupThrows || failure.cleanupFails || failure.cleanupEmpty) assert.match(error.message, /image cleanup could not be confirmed/i);
      return true;
    });
    assert.equal(interrupted.published(), false);
    assert.deepEqual(interrupted.calls, ['campusfix_create_with_image', 'upload', 'campusfix_withdraw', 'remove']);
  }
  console.log('PASS: pre-publication upload failure withdraws before independent cleanup; neither failed cleanup nor withdrawal is concealed.');

  const { createPost } = await import(actionUrl);
  function form() {
    const form = new FormData();
    for (const [key, value] of Object.entries({ type: 'issue', title: 'Fictional projector fault', body: 'Synthetic report for a shared classroom.', category: 'uni-classroom', location: 'demo-learning', synthetic: 'on' })) form.set(key, value);
    return form;
  }
  for (const emptyFile of [false, true]) {
    const missing = fixture();
    globalThis.uploadAuditClient = missing.client;
    const input = form();
    input.set('imageExpected', 'true');
    if (emptyFile) input.set('image', new File([], '', { type: 'application/octet-stream' }));
    const result = await createPost({}, input);
    assert.match(result.error, /select.*image.*again/i);
    assert.deepEqual(missing.calls, ['getClaims', 'campusfix_viewer'], 'No text-only fallback or image reservation may occur');
  }
  console.log('PASS: a visible attachment with missing file bytes cannot silently fall back to text-only publication.');

  const uncertain = fixture({ loseFinish: true, readback: 'error' });
  globalThis.uploadAuditClient = uncertain.client;
  const input = form();
  input.set('image', file);
  const state = await createPost({}, input);
  assert.equal(state.uploadUnconfirmed, true);
  const previousCalls = [...uncertain.calls];
  assert.deepEqual(await createPost(state, input), state);
  assert.deepEqual(uncertain.calls, previousCalls, 'Retrying the same uncertain form must not create another report');
  assert.equal(uncertain.published(), true);

  for (const restriction of ['confidential', 'academic', 'announcement']) {
    const denied = fixture();
    globalThis.uploadAuditClient = denied.client;
    const input = form();
    input.set('image', file);
    if (restriction === 'confidential') input.set('confidential', 'on');
    if (restriction === 'academic') input.set('category', 'uni-academic');
    if (restriction === 'announcement') { input.set('type', 'announcement'); input.set('category', 'academic'); input.set('audience', 'all'); }
    assert.ok((await createPost({}, input)).error);
    assert.deepEqual(denied.calls, ['getClaims', 'campusfix_viewer']);
  }
  for (const withImage of [false, true]) {
    const success = fixture();
    globalThis.uploadAuditClient = success.client;
    const input = form();
    if (withImage) { input.set('image', file); input.set('imageExpected', 'true'); }
    await assert.rejects(() => createPost({}, input), /REDIRECT:\/my-posts\?created=00000000-0000-4000-8000-000000000001/);
    assert.equal(success.calls.includes('campusfix_create'), !withImage);
    assert.equal(success.calls.includes('campusfix_finish_image'), withImage);
  }
  console.log('PASS: real create action maps uncertainty, blocks same-form retries, enforces image restrictions and preserves image/text success paths.');
  console.log('Evidence covers actual uploader control flow with simulated service failures, not live Storage or DB persistence.');
} finally {
  delete globalThis.uploadAuditClient;
  if (previousSecret === undefined) delete process.env.CAMPUSFIX_UPLOAD_SECRET;
  else process.env.CAMPUSFIX_UPLOAD_SECRET = previousSecret;
}
