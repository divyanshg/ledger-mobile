const { withAndroidManifest } = require('@expo/config-plugins');

/**
 * Expo config plugin to add Android image/camera permissions that are required
 * for expo-image-picker to work correctly across all Android API levels:
 *
 *  - READ_MEDIA_IMAGES           — required on Android 13+ (API 33+) to access photo library
 *  - READ_MEDIA_VISUAL_USER_SELECTED — required on Android 14+ for partial photo access
 *  - CAMERA                      — required for launchCameraAsync()
 *  - READ_EXTERNAL_STORAGE       — legacy, capped at API 32 for older devices
 *  - WRITE_EXTERNAL_STORAGE      — legacy, capped at API 28
 */
function withAndroidImagePermissions(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;

    if (!manifest['uses-permission']) {
      manifest['uses-permission'] = [];
    }

    const permissions = manifest['uses-permission'];

    const desired = [
      { name: 'android.permission.READ_MEDIA_VISUAL_USER_SELECTED' },
      { name: 'android.permission.CAMERA' },
    ];

    for (const perm of desired) {
      const alreadyExists = permissions.some(
        (p) => p.$?.['android:name'] === perm.name
      );
      if (!alreadyExists) {
        permissions.push({ $: { 'android:name': perm.name } });
      }
    }

    // Cap READ_EXTERNAL_STORAGE to API 32 (it has no effect on Android 13+)
    const readExternal = permissions.find(
      (p) =>
        p.$?.['android:name'] === 'android.permission.READ_EXTERNAL_STORAGE'
    );
    if (readExternal) {
      readExternal.$['android:maxSdkVersion'] = '32';
    }

    // Cap WRITE_EXTERNAL_STORAGE to API 28 (it has no effect on Android 9+)
    const writeExternal = permissions.find(
      (p) =>
        p.$?.['android:name'] === 'android.permission.WRITE_EXTERNAL_STORAGE'
    );
    if (writeExternal) {
      writeExternal.$['android:maxSdkVersion'] = '28';
    }

    return config;
  });
}

module.exports = withAndroidImagePermissions;
