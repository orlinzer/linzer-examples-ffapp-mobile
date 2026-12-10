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
  version: '1.2.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: 'com.linzerhub.app',
    supportsTablet: true,
    associatedDomains: ['applinks:linzerhub.local', 'webcredentials:linzerhub.local'],
    infoPlist: buildIosHardenedPlist(),
    privacyManifests: IOS_PRIVACY_MANIFEST_DATA,
  },
  android: {
    package: 'com.linzerhub.app',
    allowBackup: buildAndroidHardenedManifestConfig().allowBackup,
    intentFilters: [
      {
        action: 'VIEW',
        autoVerify: true,
        data: [{ scheme: 'https', host: 'linzerhub.local', pathPrefix: '/hub' }],
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ],
  },
  plugins: ['expo-router'],
};

export default config;
