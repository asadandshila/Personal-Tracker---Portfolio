import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MOBILE_ROOT = path.resolve(__dirname, '..');

export const SUPPORTED_ABIS = ['armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64'];

const ARCH_ALIASES = {
  armv7: 'armeabi-v7a',
  arm32: 'armeabi-v7a',
  'armeabi-v7a': 'armeabi-v7a',
  arm64: 'arm64-v8a',
  'arm64-v8a': 'arm64-v8a',
  x86: 'x86',
  x86_64: 'x86_64',
  universal: 'universal',
  all: 'all',
};

export function parseCliArgs(argv) {
  const options = {
    arch: 'all',
    mode: 'release',
    includeUniversal: true,
    clean: false,
    skipPrebuild: false,
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--clean') {
      options.clean = true;
    } else if (arg === '--skip-prebuild') {
      options.skipPrebuild = true;
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--universal') {
      options.includeUniversal = true;
    } else if (arg === '--no-universal') {
      options.includeUniversal = false;
    } else if (arg === '--arch' && argv[i + 1]) {
      options.arch = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--arch=')) {
      options.arch = arg.slice('--arch='.length);
    } else if (arg === '--mode' && argv[i + 1]) {
      options.mode = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--mode=')) {
      options.mode = arg.slice('--mode='.length);
    } else {
      throw new Error(`Unknown or incomplete option: ${arg}`);
    }
  }

  return options;
}

export function resolveBuildPlan(options) {
  const mode = String(options.mode || 'release').toLowerCase();
  if (mode !== 'release' && mode !== 'debug') {
    throw new Error(`Unsupported build mode "${options.mode}". Use "release" or "debug".`);
  }

  const rawTokens = String(options.arch || 'all')
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (rawTokens.length === 0) {
    throw new Error('At least one target architecture must be specified.');
  }

  let abis = [];
  let includeUniversal = Boolean(options.includeUniversal);
  let splitApkByAbi = true;

  if (rawTokens.includes('all')) {
    abis = [...SUPPORTED_ABIS];
    splitApkByAbi = true;
  } else {
    let universalRequested = false;
    const selectedAbis = [];

    for (const token of rawTokens) {
      const normalized = ARCH_ALIASES[token];
      if (!normalized) {
        throw new Error(
          `Unsupported architecture "${token}". Supported: all, universal, ${SUPPORTED_ABIS.join(', ')}`,
        );
      }
      if (normalized === 'universal') {
        universalRequested = true;
      } else if (!selectedAbis.includes(normalized)) {
        selectedAbis.push(normalized);
      }
    }

    if (selectedAbis.length === 0 && universalRequested) {
      abis = [...SUPPORTED_ABIS];
      splitApkByAbi = false;
      includeUniversal = true;
    } else {
      abis = selectedAbis;
      splitApkByAbi = true;
      includeUniversal = universalRequested;
    }
  }

  const gradleTask = mode === 'release' ? 'assembleRelease' : 'assembleDebug';
  const gradleTasks = options.clean ? ['clean', gradleTask] : [gradleTask];
  const gradleArgs = [
    ...gradleTasks,
    `-PreactNativeArchitectures=${abis.join(',')}`,
    `-PsplitApkByAbi=${splitApkByAbi}`,
    `-PincludeUniversalApk=${includeUniversal}`,
  ];

  const expectedOutputs = splitApkByAbi
    ? [
        ...abis.map((abi) => ({
          arch: abi,
          sourceName: `app-${abi}-${mode}.apk`,
          distName: `personal-tracker-${abi}-${mode}.apk`,
        })),
        ...(includeUniversal
          ? [
              {
                arch: 'universal',
                sourceName: `app-universal-${mode}.apk`,
                distName: `personal-tracker-universal-${mode}.apk`,
              },
            ]
          : []),
      ]
    : [
        {
          arch: 'universal',
          sourceName: `app-${mode}.apk`,
          distName: `personal-tracker-universal-${mode}.apk`,
        },
      ];

  return {
    mode,
    abis,
    splitApkByAbi,
    includeUniversal,
    gradleArgs,
    expectedOutputs,
  };
}

function printHelp() {
  console.log(`
Personal Tracker Android Multi-Architecture APK Builder

Usage:
  node scripts/build-apk.mjs [options]

Options:
  --arch <target>     all (default), armeabi-v7a (armv7), arm64-v8a (arm64),
                      x86, x86_64, universal, or comma-separated ABIs
  --mode <mode>       release (default) or debug
  --universal         Include universal APK when building --arch all (default)
  --no-universal      Exclude universal APK when building --arch all
  --clean             Run clean prebuild and Gradle clean before building
  --skip-prebuild     Skip running expo prebuild if android/ already exists
  --dry-run           Print commands and expected APK outputs without building
  -h, --help          Show this help message
`);
}

function getJavaBinaryName() {
  return process.platform === 'win32' ? 'java.exe' : 'java';
}

export function findJavaHome(env = process.env, extraCandidates = []) {
  const javaBin = getJavaBinaryName();
  if (env.JAVA_HOME && fs.existsSync(path.join(env.JAVA_HOME, 'bin', javaBin))) {
    return env.JAVA_HOME;
  }

  const directCheck = spawnSync('java', ['-version'], { stdio: 'ignore', env });
  if (directCheck.status === 0) {
    return env.JAVA_HOME || null;
  }

  const localAppData = env.LOCALAPPDATA || '';
  const programFiles = env.ProgramFiles || 'C:\\Program Files';
  const candidates = [
    ...extraCandidates,
    ...(process.platform === 'win32'
      ? [
          path.join(programFiles, 'Android', 'Android Studio', 'jbr'),
          path.join(programFiles, 'Android', 'Android Studio', 'jre'),
          path.join(localAppData, 'Programs', 'Android Studio', 'jbr'),
          'D:\\Program\\Android\\Android Studio\\jbr',
          'D:\\Program\\Android\\Android Studio\\jre',
          'D:\\Android\\Android Studio\\jbr',
          'D:\\Program Files\\Android\\Android Studio\\jbr',
        ]
      : process.platform === 'darwin'
        ? [
            '/Applications/Android Studio.app/Contents/jbr/Contents/Home',
            '/Applications/Android Studio.app/Contents/jre/Contents/Home',
          ]
        : [
            '/opt/android-studio/jbr',
            '/usr/local/android-studio/jbr',
            path.join(env.HOME || '', 'android-studio', 'jbr'),
          ]),
  ];

  for (const candidate of candidates) {
    if (candidate && fs.existsSync(path.join(candidate, 'bin', javaBin))) {
      return candidate;
    }
  }

  return undefined;
}

function resolveValidSdkRoot(dirPath) {
  if (!dirPath || !fs.existsSync(dirPath)) {
    return undefined;
  }
  if (
    fs.existsSync(path.join(dirPath, 'platforms')) ||
    fs.existsSync(path.join(dirPath, 'platform-tools'))
  ) {
    return dirPath;
  }
  for (const nestedName of ['SDK', 'sdk', 'Sdk']) {
    const nested = path.join(dirPath, nestedName);
    if (
      fs.existsSync(path.join(nested, 'platforms')) ||
      fs.existsSync(path.join(nested, 'platform-tools'))
    ) {
      return nested;
    }
  }
  return undefined;
}

export function findAndroidSdk(env = process.env, extraCandidates = []) {
  const fromEnv = resolveValidSdkRoot(env.ANDROID_HOME) || resolveValidSdkRoot(env.ANDROID_SDK_ROOT);
  if (fromEnv) {
    return fromEnv;
  }

  const localAppData = env.LOCALAPPDATA || '';
  const home = env.HOME || env.USERPROFILE || '';
  const candidates = [
    ...extraCandidates,
    ...(process.platform === 'win32'
      ? [
          path.join(localAppData, 'Android', 'Sdk'),
          'D:\\AppData\\Android\\SDK',
          'D:\\AppData\\Android',
          'D:\\Android\\Sdk',
          'C:\\Android\\Sdk',
        ]
      : process.platform === 'darwin'
        ? [path.join(home, 'Library', 'Android', 'sdk')]
        : [path.join(home, 'Android', 'Sdk')]),
  ];

  for (const candidate of candidates) {
    const resolved = resolveValidSdkRoot(candidate);
    if (resolved) {
      return resolved;
    }
    if (candidate && fs.existsSync(candidate) && extraCandidates.includes(candidate)) {
      return candidate;
    }
  }

  return undefined;
}

function resolveBuildEnvironment() {
  const missing = [];
  const nextEnv = { ...process.env, EXPO_NO_TELEMETRY: '1' };

  const javaHome = findJavaHome(nextEnv);
  if (javaHome === undefined) {
    missing.push('Java JDK 17+ (java not found on PATH / JAVA_HOME or Android Studio jbr)');
  } else if (javaHome) {
    nextEnv.JAVA_HOME = javaHome;
    nextEnv.PATH = `${path.join(javaHome, 'bin')}${path.delimiter}${nextEnv.PATH || ''}`;
  }

  const androidSdk = findAndroidSdk(nextEnv);
  if (!androidSdk) {
    missing.push('Android SDK (set ANDROID_HOME or ANDROID_SDK_ROOT)');
  } else {
    nextEnv.ANDROID_HOME = androidSdk;
    nextEnv.ANDROID_SDK_ROOT = androidSdk;
  }

  if (missing.length > 0) {
    console.error('\nMissing local Android build prerequisites:');
    for (const item of missing) {
      console.error(`  - ${item}`);
    }
    console.error(
      '\nInstall JDK 17 + Android Studio / Android SDK locally, OR run the GitHub Actions workflow (.github/workflows/android-apk.yml) / EAS Build (mobile/eas.json) to build APKs in the cloud.\n',
    );
    process.exit(1);
  }

  return nextEnv;
}

function runCommand(command, args, cwd, env = process.env) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    shell: false,
    env: {
      ...env,
      EXPO_NO_TELEMETRY: '1',
    },
  });

  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`Command failed (${result.status}): ${command} ${args.join(' ')}`);
  }
}

function getGradleCommand(androidDir, buildEnv, gradleArgs) {
  const wrapperJar = path.join(androidDir, 'gradle', 'wrapper', 'gradle-wrapper.jar');
  if (fs.existsSync(wrapperJar)) {
    const javaBin = buildEnv?.JAVA_HOME
      ? path.join(buildEnv.JAVA_HOME, 'bin', getJavaBinaryName())
      : getJavaBinaryName();
    return {
      command: javaBin,
      args: [
        '-Xmx64m',
        '-Xms64m',
        '-Dorg.gradle.appname=gradlew',
        '-jar',
        wrapperJar,
        ...gradleArgs,
      ],
    };
  }
  return {
    command: process.platform === 'win32' ? 'gradlew.bat' : './gradlew',
    args: gradleArgs,
  };
}

export function collectBuiltApks(androidAppBuildDir, distDir, plan) {
  const apkOutputDir = path.join(androidAppBuildDir, 'outputs', 'apk', plan.mode);
  fs.mkdirSync(distDir, { recursive: true });

  const collected = [];
  for (const item of plan.expectedOutputs) {
    const srcPath = path.join(apkOutputDir, item.sourceName);
    if (!fs.existsSync(srcPath)) {
      continue;
    }
    const destPath = path.join(distDir, item.distName);
    fs.copyFileSync(srcPath, destPath);
    const sizeMb = (fs.statSync(destPath).size / (1024 * 1024)).toFixed(2);
    collected.push({ arch: item.arch, path: destPath, sizeMb });
  }
  return collected;
}

export function needsWindowsBuildDirOverride(dirPath) {
  return process.platform === 'win32' && (/[&\s]/.test(dirPath) || dirPath.length > 40);
}

function main() {
  const options = parseCliArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const plan = resolveBuildPlan(options);
  const androidDir = path.join(MOBILE_ROOT, 'android');
  const androidAppDir = path.join(androidDir, 'app');
  const distDir = path.join(MOBILE_ROOT, 'dist', 'apk');
  const expoCliPath = path.join(MOBILE_ROOT, 'node_modules', 'expo', 'bin', 'cli');
  const gradlewCmd = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';

  const useShortSameDriveBuildDir = needsWindowsBuildDirOverride(MOBILE_ROOT);
  const shortRootDir = useShortSameDriveBuildDir
    ? path.join(path.parse(MOBILE_ROOT).root, '.pt-android-build')
    : null;
  const appBuildDir = shortRootDir
    ? path.join(shortRootDir, 'app')
    : path.join(androidAppDir, 'build');
  const cxxBuildDir = shortRootDir ? path.join(shortRootDir, 'cxx') : null;

  const extraGradleProps = shortRootDir
    ? [
        `-PptAppBuildDir=${appBuildDir.replace(/\\/g, '/')}`,
        `-PptCxxDir=${cxxBuildDir.replace(/\\/g, '/')}`,
      ]
    : [];
  const effectiveGradleArgs = [...plan.gradleArgs, ...extraGradleProps];

  console.log('Android APK Build Plan:');
  console.log(`  Mode: ${plan.mode}`);
  console.log(`  ABIs: ${plan.abis.join(', ')}`);
  console.log(`  Split by ABI: ${plan.splitApkByAbi}`);
  console.log(`  Include Universal: ${plan.includeUniversal}`);
  console.log(`  Output Directory: ${distDir}`);

  if (options.dryRun) {
    console.log('\n[Dry Run] Commands that would run:');
    if (!options.skipPrebuild) {
      const prebuildArgs = [expoCliPath, 'prebuild', '--platform', 'android'];
      if (options.clean) {
        prebuildArgs.push('--clean');
      }
      console.log(`  node ${prebuildArgs.join(' ')}`);
    }
    console.log(`  (in ${androidDir}) ${gradlewCmd} ${effectiveGradleArgs.join(' ')}`);
    console.log('\n[Dry Run] Expected APKs:');
    for (const item of plan.expectedOutputs) {
      console.log(`  - ${item.arch}: ${path.join(distDir, item.distName)}`);
    }
    return;
  }

  const buildEnv = resolveBuildEnvironment();
  console.log(`  JAVA_HOME: ${buildEnv.JAVA_HOME || '(from PATH)'}`);
  console.log(`  ANDROID_HOME: ${buildEnv.ANDROID_HOME}`);
  if (shortRootDir) {
    console.log(`  Windows safe build dir: ${shortRootDir}`);
  }

  const shouldPrebuild = !options.skipPrebuild && (options.clean || !fs.existsSync(androidDir));
  if (shouldPrebuild) {
    const prebuildArgs = [expoCliPath, 'prebuild', '--platform', 'android'];
    if (options.clean) {
      prebuildArgs.push('--clean');
    }
    console.log('\nGenerating native Android project via Expo prebuild...');
    runCommand(process.execPath, prebuildArgs, MOBILE_ROOT, buildEnv);
  }

  if (!fs.existsSync(androidDir)) {
    throw new Error('mobile/android directory was not found. Remove --skip-prebuild and try again.');
  }

  try {
    console.log('\nBuilding Android APKs with Gradle...');
    const gradleCmd = getGradleCommand(androidDir, buildEnv, effectiveGradleArgs);
    runCommand(gradleCmd.command, gradleCmd.args, androidDir, buildEnv);

    const built = collectBuiltApks(appBuildDir, distDir, plan);
    if (built.length === 0) {
      throw new Error(
        `No APK artifacts found in ${path.join(appBuildDir, 'outputs', 'apk', plan.mode)}`,
      );
    }

    console.log('\nBuilt Android APKs:');
    for (const item of built) {
      console.log(`  - [${item.arch}] ${item.path} (${item.sizeMb} MB)`);
    }
  } finally {
    if (shortRootDir && fs.existsSync(shortRootDir)) {
      try {
        fs.rmSync(shortRootDir, { recursive: true, force: true });
      } catch {
        // Ignore locked Gradle daemon handles if any; artifacts are already copied to dist/apk.
      }
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(`\nBuild failed: ${error.message}`);
    process.exit(1);
  }
}
