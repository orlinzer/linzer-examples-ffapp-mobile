import { describe, expect, it } from 'vitest';
import {
  createConsentStore,
  createEntitlementStore,
  createWorkspaceCacheStore,
  formatRegionalDateTime,
  getDirection,
  getPermissionRationale,
  shouldRenderAds,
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

    const entStore = createEntitlementStore({
      tenant_id: '00000000-0000-7000-8000-000000000202',
      plan_code: 'free',
      plan_name: 'Free',
      provider: 'local_sim',
      status: 'free',
      ad_free: false,
      current_period_end: null,
      grace_until: null,
      trial_reminder_sent_at: null,
      recovery_banner: 'none',
      quotas: { max_seats: 3, max_items: 50, max_storage_bytes: 52428800, max_ai_tokens_monthly: 5000 },
      meters: [],
    });
    expect(shouldRenderAds(entStore.getState().entitlement, { advertising: false }).personalized).toBe(false);
    entStore.getState().setEntitlement({ ...entStore.getState().entitlement!, ad_free: true, status: 'active' });
    expect(shouldRenderAds(entStore.getState().entitlement, { advertising: true }).shouldRender).toBe(false);
  });
});
