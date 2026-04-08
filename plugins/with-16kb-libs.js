const { withAppBuildGradle } = require('@expo/config-plugins');

/**
 * Expo config plugin to exclude Glide's avif-integration module which ships
 * a prebuilt libavif_android.so that is only 4KB-aligned.
 *
 * Google Play requires all native libraries to be 16KB page-size aligned.
 * Glide's avif-integration at 4.16.0 does not meet this requirement.
 * Since AVIF image support is not needed for this app, we exclude it entirely.
 */
function with16KBLibs(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.language !== 'groovy') {
      throw new Error('with16KBLibs: Only Groovy build.gradle is supported');
    }

    const marker = '// [with16KBLibs]';

    if (config.modResults.contents.includes(marker)) {
      return config;
    }

    const snippet = `
${marker}
// Exclude Glide AVIF integration — its libavif_android.so is not 16KB-aligned
configurations.configureEach {
    exclude group: 'com.github.bumptech.glide', module: 'avif-integration'
}
`;

    config.modResults.contents = config.modResults.contents + snippet;
    return config;
  });
}

module.exports = with16KBLibs;
