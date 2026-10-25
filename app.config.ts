import type { ConfigContext, ExpoConfig } from '@expo/config';
import type { AppIconBadgeConfig } from 'app-icon-badge/types';

import { ClientEnv, Env } from './env';

const appIconBadgeConfig: AppIconBadgeConfig = {
  enabled: Env.APP_ENV !== 'production',
  badges: [
    {
      text: Env.APP_ENV,
      type: 'banner',
      color: 'white',
    },
    {
      text: Env.VERSION.toString(),
      type: 'ribbon',
      color: 'white',
    },
  ],
};

// eslint-disable-next-line max-lines-per-function
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: Env.NAME,
  description: `${Env.NAME} - Digital ledger app for managing customer accounts, tracking purchases & payments, and sending SMS transaction notifications to customers.`,
  owner: Env.EXPO_ACCOUNT_OWNER,
  scheme: Env.SCHEME,
  slug: 'rightkhata',
  version: Env.VERSION.toString(),
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  newArchEnabled: true,
  updates: {
    url: 'https://u.expo.dev/a8161f75-741b-4490-99b6-67dfa3474877',
    checkAutomatically: 'ON_LOAD',
    fallbackToCacheTimeout: 0,
  },
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: false,
    bundleIdentifier: Env.BUNDLE_ID,
    runtimeVersion: '1.0.0',
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      LSApplicationQueriesSchemes: ['whatsapp'],
      NSCameraUsageDescription:
        'RightKhata uses the camera so you can capture profile photos and upload bill images for ledger transactions. For example, you can take a photo of a purchase bill and attach it to an entry.',
      NSPhotoLibraryUsageDescription:
        'RightKhata accesses your photo library so you can choose existing profile photos and bill images to attach to ledger transactions. For example, you can select a bill image from your gallery and upload it to a transaction.',
    },
    icon: {
      dark: './assets/ios-dark.png',
      light: './assets/ios-light.png',
    },
  },
  experiments: {
    typedRoutes: true,
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#AD2228',
    },
    edgeToEdgeEnabled: true,
    newArchEnabled: true,
    userInterfaceStyle: 'light',
    package: Env.PACKAGE,
    runtimeVersion: '1.0.0',
  },
  plugins: [
    [
      '@sentry/react-native/expo',
      {
        url: 'https://sentry.io/',
        project: 'react-native',
        organization: 'itcrafterhub',
      },
    ],
    [
      'expo-splash-screen',
      {
        backgroundColor: '#AD2228',
        image: './assets/transparent.png',
        imageWidth: 150,
      },
    ],
    [
      'expo-build-properties',
      {
        android: {
          usesCleartextTraffic: true, // Enables HTTP requests
        },
      },
    ],
    [
      'expo-font',
      {
        fonts: ['./assets/fonts/Inter.ttf'],
      },
    ],
    [
      'expo-image-picker',
      {
        cameraPermission:
          'RightKhata uses the camera so you can capture profile photos and upload bill images for ledger transactions. For example, you can take a photo of a purchase bill and attach it to an entry.',
        photosPermission:
          'RightKhata accesses your photo library so you can choose existing profile photos and bill images to attach to ledger transactions. For example, you can select a bill image from your gallery and upload it to a transaction.',
      },
    ],
    'expo-localization',
    'expo-router',
    '@react-native-community/datetimepicker',
    ['app-icon-badge', appIconBadgeConfig],
    ['react-native-edge-to-edge'],
    ['./plugins/with-ndk-version.js', '27.1.12297006'],
    ['./plugins/with-16kb-libs.js'],
    ['./plugins/with-android-image-permissions.js'],
  ],
  extra: {
    ...ClientEnv,
    eas: {
      projectId: Env.EAS_PROJECT_ID,
    },
  },
});
