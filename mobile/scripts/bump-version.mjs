import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MOBILE_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(MOBILE_ROOT, '..');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

export function parseSemver(version) {
  const cleaned = String(version || '').trim().replace(/^v/i, '');
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(cleaned);
  if (!match) {
    throw new Error(`Invalid semantic version "${version}". Expected format: X.Y.Z (e.g. 1.2.3).`);
  }
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    version: `${Number(match[1])}.${Number(match[2])}.${Number(match[3])}`,
  };
}

export function computeNextVersion(currentVersion, currentCode, targetArg, explicitCode) {
  const cur = parseSemver(currentVersion);
  let next;

  if (targetArg === 'patch') {
    next = { major: cur.major, minor: cur.minor, patch: cur.patch + 1 };
  } else if (targetArg === 'minor') {
    next = { major: cur.major, minor: cur.minor + 1, patch: 0 };
  } else if (targetArg === 'major') {
    next = { major: cur.major + 1, minor: 0, patch: 0 };
  } else {
    next = parseSemver(targetArg);
  }

  const nextVersion = `${next.major}.${next.minor}.${next.patch}`;
  const monotonicCode = next.major * 10000 + next.minor * 100 + next.patch;
  const parsedCurrentCode = Number(currentCode || 1);
  const nextCode =
    explicitCode !== undefined
      ? Number(explicitCode)
      : Math.max(parsedCurrentCode + 1, monotonicCode);

  if (!Number.isInteger(nextCode) || nextCode < 1) {
    throw new Error(`Invalid Android versionCode "${explicitCode}". Must be a positive integer.`);
  }

  return {
    version: nextVersion,
    versionCode: nextCode,
  };
}

function parseArgs(argv) {
  const options = {
    target: null,
    code: undefined,
    show: false,
    tag: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--show') {
      options.show = true;
    } else if (arg === '--tag') {
      options.tag = true;
    } else if ((arg === '--from-tag' || arg === '--version') && argv[i + 1]) {
      options.target = argv[i + 1];
      i += 1;
    } else if (arg === '--code' && argv[i + 1]) {
      options.code = argv[i + 1];
      i += 1;
    } else if (!arg.startsWith('-') && !options.target) {
      options.target = arg;
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`);
    }
  }

  return options;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const appJsonPath = path.join(MOBILE_ROOT, 'app.json');
  const mobilePkgPath = path.join(MOBILE_ROOT, 'package.json');
  const rootPkgPath = path.join(REPO_ROOT, 'package.json');

  const appJson = readJson(appJsonPath);
  const currentVersion = appJson.expo.version || '1.0.0';
  const currentCode = appJson.expo.android?.versionCode || 1;

  if (options.show || !options.target) {
    console.log(`App Version: ${currentVersion}`);
    console.log(`Android versionCode: ${currentCode}`);
    console.log(`Git Tag Name: v${currentVersion}`);
    return;
  }

  const next = computeNextVersion(currentVersion, currentCode, options.target, options.code);

  appJson.expo.version = next.version;
  appJson.expo.android = {
    ...(appJson.expo.android || {}),
    versionCode: next.versionCode,
  };
  writeJson(appJsonPath, appJson);

  if (fs.existsSync(mobilePkgPath)) {
    const mobilePkg = readJson(mobilePkgPath);
    mobilePkg.version = next.version;
    writeJson(mobilePkgPath, mobilePkg);
  }

  if (fs.existsSync(rootPkgPath)) {
    const rootPkg = readJson(rootPkgPath);
    rootPkg.version = next.version;
    writeJson(rootPkgPath, rootPkg);
  }

  console.log(`Updated version: ${currentVersion} (code ${currentCode}) -> ${next.version} (code ${next.versionCode})`);

  if (options.tag) {
    const tagName = `v${next.version}`;
    const gitAdd = spawnSync(
      'git',
      ['add', 'mobile/app.json', 'mobile/package.json', 'package.json'],
      { cwd: REPO_ROOT, stdio: 'inherit' },
    );
    if (gitAdd.status !== 0) {
      throw new Error('git add failed while preparing version commit.');
    }
    const gitCommit = spawnSync('git', ['commit', '-m', `chore(release): ${tagName}`], {
      cwd: REPO_ROOT,
      stdio: 'inherit',
    });
    if (gitCommit.status !== 0) {
      throw new Error('git commit failed while creating release commit.');
    }
    const gitTag = spawnSync('git', ['tag', tagName], { cwd: REPO_ROOT, stdio: 'inherit' });
    if (gitTag.status !== 0) {
      throw new Error(`git tag ${tagName} failed.`);
    }
    console.log(`Created commit and git tag ${tagName}. Push with: git push origin main --tags`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(`Version update failed: ${error.message}`);
    process.exit(1);
  }
}
