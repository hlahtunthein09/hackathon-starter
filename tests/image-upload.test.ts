import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('actual uploader preserves uncertain publications and handles independent cleanup failures', () => {
  const result = spawnSync(process.execPath, ['--conditions=react-server', '--experimental-strip-types', fileURLToPath(new URL('../scripts/audit-image-upload.mjs', import.meta.url))], {
    encoding: 'utf8', timeout: 20000, env: { ...process.env, NODE_OPTIONS: '' },
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
});
