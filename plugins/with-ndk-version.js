const { withGradleProperties } = require('@expo/config-plugins');

/**
 * Expo config plugin to set the Android NDK version in gradle.properties.
 * Required for 16KB memory page size support (NDK 27+).
 */
function withNdkVersion(config, ndkVersion = '27.1.12297006') {
  return withGradleProperties(config, (config) => {
    const props = config.modResults;
    const existing = props.find(
      (p) => p.type === 'property' && p.key === 'android.ndkVersion'
    );
    if (existing) {
      existing.value = ndkVersion;
    } else {
      props.push({
        type: 'property',
        key: 'android.ndkVersion',
        value: ndkVersion,
      });
    }
    return config;
  });
}

module.exports = withNdkVersion;
