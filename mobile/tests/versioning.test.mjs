import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeNextVersion, parseSemver } from '../scripts/bump-version.mjs';

test('parseSemver handles plain and v-prefixed tags', () => {
  assert.deepEqual(parseSemver('1.2.3'), { major: 1, minor: 2, patch: 3, version: '1.2.3' });
  assert.deepEqual(parseSemver('v2.0.5'), { major: 2, minor: 0, patch: 5, version: '2.0.5' });
  assert.throws(() => parseSemver('1.2'), /Invalid semantic version/);
});

test('computeNextVersion increments semver and keeps versionCode monotonic', () => {
  assert.deepEqual(computeNextVersion('1.0.0', 1, 'patch'), {
    version: '1.0.1',
    versionCode: 10001,
  });
  assert.deepEqual(computeNextVersion('1.0.1', 10001, 'minor'), {
    version: '1.1.0',
    versionCode: 10100,
  });
  assert.deepEqual(computeNextVersion('1.1.0', 10100, 'major'), {
    version: '2.0.0',
    versionCode: 20000,
  });
  assert.deepEqual(computeNextVersion('1.0.0', 50000, 'v1.0.2'), {
    version: '1.0.2',
    versionCode: 50001,
  });
  assert.deepEqual(computeNextVersion('1.0.0', 1, 'v1.2.3', 42), {
    version: '1.2.3',
    versionCode: 42,
  });
});
