const { withAndroidManifest, withAppBuildGradle } = require('expo/config-plugins');

const ABI_SPLITS_START = '// >>> PERSONAL_TRACKER_ABI_SPLITS';
const ABI_SPLITS_END = '// <<< PERSONAL_TRACKER_ABI_SPLITS';
const BUILD_DIR_OVERRIDE_MARKER = '// >>> PERSONAL_TRACKER_BUILD_DIR';

const BUILD_DIR_OVERRIDE_BLOCK = `${BUILD_DIR_OVERRIDE_MARKER}
if (project.hasProperty('ptAppBuildDir')) {
    layout.buildDirectory.set(file(project.property('ptAppBuildDir')))
}
// <<< PERSONAL_TRACKER_BUILD_DIR`;

const ABI_SPLITS_BLOCK = `    ${ABI_SPLITS_START}
    if (System.getProperty('os.name').toLowerCase().contains('windows')) {
        defaultConfig {
            externalNativeBuild {
                cmake {
                    arguments "-DCMAKE_OBJECT_PATH_MAX=240"
                }
            }
        }
        if (project.hasProperty('ptCxxDir')) {
            externalNativeBuild {
                cmake {
                    buildStagingDirectory = file(project.property('ptCxxDir'))
                }
            }
        }
    }
    splits {
        abi {
            def shouldSplitByAbi = project.hasProperty('splitApkByAbi') && project.property('splitApkByAbi').toString().toBoolean()
            def shouldIncludeUniversal = !project.hasProperty('includeUniversalApk') || project.property('includeUniversalApk').toString().toBoolean()
            def targetAbis = project.hasProperty('reactNativeArchitectures')
                ? project.property('reactNativeArchitectures').toString().split(',').collect { it.trim() }.findAll { it }
                : ['armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64']

            enable shouldSplitByAbi
            reset()
            include(*targetAbis)
            universalApk shouldIncludeUniversal
        }
    }
    ${ABI_SPLITS_END}`;

function applyRelativeHermesCommand(contents) {
  const absoluteHermesRegex =
    /hermesCommand\s*=\s*new File\(\["node",\s*"--print",\s*"require\.resolve\('hermes-compiler\/package\.json',\s*\{\s*paths:\s*\[require\.resolve\('react-native\/package\.json'\)\]\s*\}\)"\]\.execute\(null,\s*rootDir\)\.text\.trim\(\)\)\.getParentFile\(\)\.getAbsolutePath\(\)\s*\+\s*"\/hermesc\/%OS-BIN%\/hermesc"/;

  if (!absoluteHermesRegex.test(contents)) {
    return contents;
  }

  return contents.replace(
    absoluteHermesRegex,
    `hermesCommand = rootDir.getParentFile().toPath().relativize(new File(["node", "--print", "require.resolve('hermes-compiler/package.json', { paths: [require.resolve('react-native/package.json')] })"].execute(null, rootDir).text.trim()).getParentFile().toPath()).toString().replace('\\\\', '/') + "/hermesc/%OS-BIN%/hermesc"`,
  );
}

function applyAbiSplitsToGradle(contents) {
  let updated = applyRelativeHermesCommand(contents);

  if (!updated.includes(BUILD_DIR_OVERRIDE_MARKER)) {
    const androidBlockMatch = /android\s*\{/.exec(updated);
    if (!androidBlockMatch) {
      throw new Error('Could not find android { ... } block in android/app/build.gradle');
    }
    updated = `${updated.slice(0, androidBlockMatch.index)}${BUILD_DIR_OVERRIDE_BLOCK}\n\n${updated.slice(androidBlockMatch.index)}`;
  }

  if (updated.includes(ABI_SPLITS_START) && updated.includes(ABI_SPLITS_END)) {
    return updated;
  }

  const androidBlockMatch = /android\s*\{/.exec(updated);
  if (!androidBlockMatch) {
    throw new Error('Could not find android { ... } block in android/app/build.gradle');
  }

  const insertPosition = androidBlockMatch.index + androidBlockMatch[0].length;
  return `${updated.slice(0, insertPosition)}\n${ABI_SPLITS_BLOCK}${updated.slice(insertPosition)}`;
}

function applyCleartextTrafficToManifest(manifest) {
  const applications = manifest?.manifest?.application;
  if (Array.isArray(applications) && applications.length > 0) {
    applications[0].$ = {
      ...(applications[0].$ || {}),
      'android:usesCleartextTraffic': 'true',
    };
  }
  return manifest;
}

function withAndroidAbiSplits(config) {
  let updated = withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language === 'groovy') {
      mod.modResults.contents = applyAbiSplitsToGradle(mod.modResults.contents);
    }
    return mod;
  });

  updated = withAndroidManifest(updated, (mod) => {
    mod.modResults = applyCleartextTrafficToManifest(mod.modResults);
    return mod;
  });

  return updated;
}

module.exports = withAndroidAbiSplits;
module.exports.applyAbiSplitsToGradle = applyAbiSplitsToGradle;
module.exports.applyCleartextTrafficToManifest = applyCleartextTrafficToManifest;
module.exports.ABI_SPLITS_START = ABI_SPLITS_START;
