/**
 * Deterministic Expo Config Plugin security builders, store compliance manifests,
 * R8/ProGuard hardening & native extension targets (TEC-010, TEC-011, TEC-016, NFR-SEC-011/014).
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
    NSFaceIDUsageDescription: 'Unlock Linzer Hub sensitive workspace views using Face ID or Touch ID.',
    NSCameraUsageDescription: 'Capture photos and participate in WebRTC video calls.',
    NSMicrophoneUsageDescription: 'Participate in WebRTC audio calls and record workspace voice notes.',
    NSLocationWhenInUseUsageDescription: 'Optionally attach coordinates to items or search nearby workspace records.',
    UIBackgroundModes: ['voip', 'audio', 'remote-notification'],
    SKAdNetworkItems: [{ SKAdNetworkIdentifier: 'cstr6suwn9.skadnetwork' }],
  };
}

export const IOS_NATIVE_EXTENSION_TARGETS = [
  'LinzerHubWidgetExtension',
  'LinzerHubShareExtension',
  'LinzerHubCallKitProvider',
] as const;

export const ANDROID_R8_PROGUARD_RULES = `
# Linzer Hub Release Minification & Log Stripping (NFR-SEC-011 / TEC-011)
-assumenosideeffects class android.util.Log {
  public static boolean isLoggable(java.lang.String, int);
  public static int v(...);
  public static int d(...);
  public static int i(...);
}
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-dontobfuscate false
`.trim();

export const MOBILE_PRIVACY_SHIELD_CONFIG = {
  androidFlagSecureRoutes: ['/admin', '/auth/mfa', '/billing', '/settings/security'],
  iosAppSwitcherBlurOnResignActive: true,
} as const;

export function buildAndroidHardenedManifestConfig() {
  return {
    allowBackup: false,
    enableMinifyInReleaseBuilds: true,
    proguardRules: ANDROID_R8_PROGUARD_RULES,
    permissions: [
      'com.google.android.gms.permission.AD_ID',
      'android.permission.FOREGROUND_SERVICE_MICROPHONE',
      'android.permission.FOREGROUND_SERVICE_CAMERA',
      'android.permission.USE_BIOMETRIC',
      'android.permission.ACCESS_FINE_LOCATION',
    ],
    services: ['com.linzerhub.app.voip.LinzerConnectionService'],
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
