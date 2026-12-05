/**
 * Deterministic Expo Config Plugin security builders (TEC-010, TEC-011, TEC-016, DES-SEC-006).
 */
export function buildIosHardenedPlist(basePlist: Record<string, unknown> = {}) {
  return {
    ...basePlist,
    ITSAppUsesNonExemptEncryption: false,
    NSAppTransportSecurity: {
      NSAllowsArbitraryLoads: false,
    },
    NSUserTrackingUsageDescription:
      'Linzer Hub only uses tracking identifiers if you opt in to promotional attribution.',
  };
}

export function buildAndroidHardenedManifestConfig() {
  return {
    allowBackup: false,
    networkSecurityConfigXml: `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
  <base-config cleartextTrafficPermitted="false" />
  <debug-overrides>
    <trust-anchors>
      <certificates src="system" />
      <certificates src="user" />
    </trust-anchors>
  </debug-overrides>
</network-security-config>
`,
  };
}

export const IOS_PRIVACY_MANIFEST_DATA = {
  NSPrivacyTracking: false,
  NSPrivacyTrackingDomains: [],
  NSPrivacyAccessedAPITypes: [
    {
      NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
      NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
    },
    {
      NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp',
      NSPrivacyAccessedAPITypeReasons: ['C617.1'],
    },
    {
      NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace',
      NSPrivacyAccessedAPITypeReasons: ['E174.1'],
    },
  ],
};
