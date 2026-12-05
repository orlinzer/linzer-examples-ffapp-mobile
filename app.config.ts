import type { ExpoConfig } from 'expo/config';
import {
  buildAndroidHardenedManifestConfig,
  buildIosHardenedPlist,
  IOS_PRIVACY_MANIFEST_DATA,
} from './plugins/withHardenedSecurity';

const config: ExpoConfig = {
  name: 'Linzer Hub',
  slug: 'linzer-hub',
  scheme: 'linzerhub',
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: 'com.linzerhub.app',
    supportsTablet: true,
    infoPlist: buildIosHardenedPlist(),
    privacyManifests: IOS_PRIVACY_MANIFEST_DATA,
  },
  android: {
    package: 'com.linzerhub.app',
    allowBackup: buildAndroidHardenedManifestConfig().allowBackup,
  },
  plugins: ['expo-router'],
};

export default config;
