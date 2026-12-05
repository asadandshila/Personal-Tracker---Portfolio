import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  collectBuiltApks,
  findAndroidSdk,
  findJavaHome,
  parseCliArgs,
  resolveBuildPlan,
} from '../scripts/build-apk.mjs';

const require = createRequire(import.meta.url);
const {
  ABI_SPLITS_START,
  applyAbiSplitsToGradle,
  applyCleartextTrafficToManifest,
} = require('../plugins/withAndroidAbiSplits.js');

test('applyAbiSplitsToGradle injects splits block once inside android {}', () => {
  const sampleGradle = `
android {
    compileSdkVersion 35
    defaultConfig {
        applicationId "com.personaltracker.app"
    }
}
`;
  const once = applyAbiSplitsToGradle(sampleGradle);
  assert.ok(once.includes(ABI_SPLITS_START));
  assert.ok(once.includes('splits {'));
  assert.ok(once.includes('universalApk shouldIncludeUniversal'));

  const twice = applyAbiSplitsToGradle(once);
  assert.equal(twice, once, 'applyAbiSplitsToGradle must be idempotent');
});

test('applyCleartextTrafficToManifest enables android:usesCleartextTraffic', () => {
  const manifest = {
    manifest: {
      application: [{ $: { 'android:name': '.MainApplication' } }],
    },
  };
  const result = applyCleartextTrafficToManifest(manifest);
  assert.equal(result.manifest.application[0].$['android:usesCleartextTraffic'], 'true');
});

test('resolveBuildPlan resolves all ABIs plus universal by default', () => {
  const plan = resolveBuildPlan(parseCliArgs([]));
  assert.equal(plan.mode, 'release');
  assert.deepEqual(plan.abis, ['armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64']);
  assert.equal(plan.splitApkByAbi, true);
  assert.equal(plan.includeUniversal, true);
  assert.equal(plan.expectedOutputs.length, 5);
  assert.ok(plan.gradleArgs.includes('-PreactNativeArchitectures=armeabi-v7a,arm64-v8a,x86,x86_64'));
  assert.ok(plan.gradleArgs.includes('-PsplitApkByAbi=true'));
  assert.ok(plan.gradleArgs.includes('-PincludeUniversalApk=true'));
});

test('resolveBuildPlan supports single architecture aliases and universal-only builds', () => {
  const arm64 = resolveBuildPlan(parseCliArgs(['--arch', 'arm64', '--mode', 'debug']));
  assert.equal(arm64.mode, 'debug');
  assert.deepEqual(arm64.abis, ['arm64-v8a']);
  assert.equal(arm64.includeUniversal, false);
  assert.deepEqual(
    arm64.expectedOutputs.map((o) => o.distName),
    ['personal-tracker-arm64-v8a-debug.apk'],
  );

  const armv7 = resolveBuildPlan(parseCliArgs(['--arch=armv7']));
  assert.deepEqual(armv7.abis, ['armeabi-v7a']);

  const multi = resolveBuildPlan(parseCliArgs(['--arch', 'arm64-v8a,x86_64']));
  assert.deepEqual(multi.abis, ['arm64-v8a', 'x86_64']);
  assert.equal(multi.expectedOutputs.length, 2);

  const universal = resolveBuildPlan(parseCliArgs(['--arch', 'universal']));
  assert.equal(universal.splitApkByAbi, false);
  assert.equal(universal.includeUniversal, true);
  assert.deepEqual(
    universal.expectedOutputs.map((o) => o.distName),
    ['personal-tracker-universal-release.apk'],
  );
});

test('collectBuiltApks copies per-architecture APKs into dist/apk', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'apk-builder-test-'));
  try {
    const androidAppBuildDir = path.join(tempRoot, 'android', 'app', 'build');
    const apkOutDir = path.join(androidAppBuildDir, 'outputs', 'apk', 'release');
    const distDir = path.join(tempRoot, 'dist', 'apk');
    await fs.mkdir(apkOutDir, { recursive: true });

    const plan = resolveBuildPlan(parseCliArgs(['--arch', 'all']));
    for (const item of plan.expectedOutputs) {
      await fs.writeFile(path.join(apkOutDir, item.sourceName), `dummy-${item.arch}`);
    }

    const collected = collectBuiltApks(androidAppBuildDir, distDir, plan);
    assert.equal(collected.length, 5);
    for (const item of plan.expectedOutputs) {
      const copied = await fs.readFile(path.join(distDir, item.distName), 'utf8');
      assert.equal(copied, `dummy-${item.arch}`);
    }
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true });
  }
});

test('findJavaHome and findAndroidSdk discover custom/bundled locations', async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'apk-env-test-'));
  try {
    const fakeJbr = path.join(tempRoot, 'Android Studio', 'jbr');
    const fakeSdk = path.join(tempRoot, 'AndroidSdk');
    const javaBin = process.platform === 'win32' ? 'java.exe' : 'java';

    await fs.mkdir(path.join(fakeJbr, 'bin'), { recursive: true });
    await fs.writeFile(path.join(fakeJbr, 'bin', javaBin), '');
    await fs.mkdir(fakeSdk, { recursive: true });

    const foundJava = findJavaHome({ PATH: '' }, [fakeJbr]);
    assert.equal(foundJava, fakeJbr);

    const foundSdk = findAndroidSdk({}, [fakeSdk]);
    assert.equal(foundSdk, fakeSdk);

    const nestedParent = path.join(tempRoot, 'ParentAndroid');
    const nestedSdk = path.join(nestedParent, 'SDK');
    await fs.mkdir(path.join(nestedSdk, 'platforms'), { recursive: true });
    assert.equal(findAndroidSdk({ ANDROID_HOME: nestedParent }), nestedSdk);
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true });
  }
});
