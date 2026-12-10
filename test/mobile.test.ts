import { describe, expect, it } from 'vitest';
import {
  createConsentStore,
  createWorkspaceCacheStore,
  formatRegionalDateTime,
  getDirection,
  getPermissionRationale,
} from '@ffapp/core';
import { darkRnTheme, getRnTheme, lightRnTheme } from '@ffapp/tokens/rn';
import {
  buildAndroidHardenedManifestConfig,
  buildIosHardenedPlist,
  IOS_PRIVACY_MANIFEST_DATA,
} from '../plugins/withHardenedSecurity';

describe('Expo Mobile Stage 1 Hardening & Shared Integration', () => {
  it('enforces iOS ATS, PrivacyInfo.xcprivacy, and Android cleartext/backup blocks', () => {
    const plist = buildIosHardenedPlist();
    expect(plist.ITSAppUsesNonExemptEncryption).toBe(false);
    expect(plist.NSAppTransportSecurity).toEqual({ NSAllowsArbitraryLoads: false });
    expect(IOS_PRIVACY_MANIFEST_DATA.NSPrivacyAccessedAPITypes.length).toBeGreaterThanOrEqual(3);

    const android = buildAndroidHardenedManifestConfig();
    expect(android.allowBackup).toBe(false);
    expect(android.networkSecurityConfigXml).toContain('cleartextTrafficPermitted="false"');
    expect(android.networkSecurityConfigXml).toContain('<base-config cleartextTrafficPermitted="false"');
    expect(plist.NSAppTransportSecurity.NSAllowsArbitraryLoads).toBe(false);
  });

  it('consumes Layer 1 @ffapp/tokens RN theme & @ffapp/core defaults', () => {
    expect(getRnTheme('light')).toEqual(lightRnTheme);
    expect(getRnTheme('dark')).toEqual(darkRnTheme);
    expect(getDirection('he')).toBe('rtl');
    expect(createConsentStore().getState().analytics).toBe(false);
    expect(formatRegionalDateTime('2026-12-06T00:00:00.000Z')).toContain('2026');
    expect(createWorkspaceCacheStore().getState().outbox).toEqual([]);
    expect(getPermissionRationale('notifications', 'en').permission).toBe('notifications');
  });
});
