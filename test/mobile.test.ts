import { describe, expect, it } from 'vitest';
import {
  EU_AI_ACT_ART50_NOTICE,
  computeAdaptiveSimulcastLayer,
  createConsentStore,
  createEntitlementStore,
  createNavigationStateRestorer,
  createWorkspaceCacheStore,
  evaluateMobileTrackingPermission,
  evaluateRecordingBanner,
  evaluateRolloutFlag,
  evaluateStoreReviewEligibility,
  formatCitationLabel,
  formatRegionalDateTime,
  generateRfc5545Ics,
  getDirection,
  getPermissionRationale,
  isSemverAtLeast,
  parseSafeDeepLink,
  parseSseChunk,
  resolveAdaptiveMediaPlayback,
  resolveAudioOnlyFallback,
  scrubPiiObject,
  scrubPiiString,
  shouldRenderAds,
  triggerSafeHaptic,
} from '@ffapp/core';
import { darkRnTheme, getRnTheme, lightRnTheme } from '@ffapp/tokens/rn';
import {
  ANDROID_R8_PROGUARD_RULES,
  IOS_NATIVE_EXTENSION_TARGETS,
  IOS_PRIVACY_MANIFEST_DATA,
  buildAndroidHardenedManifestConfig,
  buildIosHardenedPlist,
} from '../plugins/withHardenedSecurity';
import {
  BiometricAppLockController,
  NativeVoipCallController,
  PrivacyScreenShieldController,
  buildAppleSignInConfig,
  buildHomeWidgetSnapshot,
  handlePushQuickAction,
  isAllowedMobileWebViewUrl,
} from '../src/native/os-integrations';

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

  it('scrubs PII in client telemetry and evaluates force-update semver + rollout flags (Stage 6)', () => {
    expect(scrubPiiString('Contact alice@example.com with JWT eyJhbGciOiJFZERTQSJ9.eyJzdWIiOiIxMjM0NTYifQ.sig123456')).toBe(
      'Contact [REDACTED_EMAIL] with JWT [REDACTED_JWT]',
    );
    expect(scrubPiiObject({ email: 'a@b.com', note: 'user@c.org' })).toEqual({
      email: '[REDACTED]',
      note: '[REDACTED_EMAIL]',
    });
    expect(isSemverAtLeast('1.0.0', '1.0.0')).toBe(true);
    expect(isSemverAtLeast('0.5.0', '1.0.0')).toBe(false);
    expect(evaluateRolloutFlag('obs', true, 100, 'user-1')).toBe(true);
    expect(evaluateRolloutFlag('obs', true, 0, 'user-1')).toBe(false);
  });

  it('parses AI SSE frames, formats citations, and carries EU AI Act Art 50 disclosure (Stage 7A)', () => {
    expect(EU_AI_ACT_ART50_NOTICE).toContain('EU AI Act Article 50');
    const sse = parseSseChunk('event: token\ndata: {"text":"grounded"}\n\n');
    expect(sse.events).toEqual([{ event: 'token', data: '{"text":"grounded"}' }]);
    expect(formatCitationLabel(1, 'Runbook', 0.91)).toBe('[1] Runbook (91%)');
  });

  it('evaluates audio-only fallback, adaptive simulcast layers, and recording banners (Stage 7B)', () => {
    const lobby = resolveAudioOnlyFallback(
      {
        audioInputId: 'default',
        videoInputId: 'default',
        audioOutputId: 'speaker',
        echoCancellation: true,
        noiseSuppression: true,
        audioOnly: false,
      },
      { cameraGranted: false, micGranted: true },
    );
    expect(lobby.audioOnly).toBe(true);
    expect(lobby.canJoin).toBe(true);
    expect(
      computeAdaptiveSimulcastLayer({ rttMs: 780, jitterMs: 92, packetLossPct: 21, availableBitrateKbps: 80 })
        .shouldRestartIce,
    ).toBe(true);
    expect(evaluateRecordingBanner({ recording_active: true, transcription_active: false }, false).bannerRequired).toBe(
      true,
    );
  });

  it('enforces Stage 8 R8/ProGuard rules, WebView allowlist, FLAG_SECURE, Biometric Lock, ATT/AD_ID, Apple Sign-In, CallKit, Widgets, Nav Restore & Review Throttle', () => {
    const plist = buildIosHardenedPlist();
    expect(plist.UIBackgroundModes).toContain('voip');
    expect(plist.SKAdNetworkItems.length).toBeGreaterThanOrEqual(1);
    expect(IOS_NATIVE_EXTENSION_TARGETS).toContain('LinzerHubCallKitProvider');

    const android = buildAndroidHardenedManifestConfig();
    expect(android.enableMinifyInReleaseBuilds).toBe(true);
    expect(android.permissions).toContain('com.google.android.gms.permission.AD_ID');
    expect(ANDROID_R8_PROGUARD_RULES).toContain('assumenosideeffects class android.util.Log');

    expect(isAllowedMobileWebViewUrl('https://linzerhub.local/hub/demo')).toBe(true);
    expect(isAllowedMobileWebViewUrl('https://evil.example.org/phish')).toBe(false);

    expect(PrivacyScreenShieldController('/auth/mfa', 'active').androidFlagSecure).toBe(true);
    expect(PrivacyScreenShieldController('/home', 'background').iosBlurOverlayActive).toBe(true);

    const bio = new BiometricAppLockController(true);
    bio.onAppBackgrounded();
    expect(bio.isLocked()).toBe(true);
    expect(bio.unlockWithBiometricOrPin(true)).toBe(true);
    expect(bio.isLocked()).toBe(false);

    expect(buildAppleSignInConfig('nonce-1').supportsPrivateRelayEmail).toBe(true);
    expect(evaluateMobileTrackingPermission({ platform: 'ios', attStatus: 'denied' }).canTrackCrossApp).toBe(false);
    expect(parseSafeDeepLink('linzerhub://hub/test?ref=attr_99').attributionToken).toBe('attr_99');

    const voip = new NativeVoipCallController();
    expect(voip.startOutgoingOrIncomingCall('call-1', 'android').foregroundServiceRunning).toBe(true);
    voip.endCall();
    expect(voip.getState().activeCallId).toBeNull();

    expect(buildHomeWidgetSnapshot('Pro Workspace', 2, 'Runbook').widgetTarget).toContain('WidgetKit');
    expect(handlePushQuickAction('approve', 'ap-1').handled).toBe(true);
    expect(triggerSafeHaptic('success', true, () => undefined)).toBe(true);
    expect(resolveAdaptiveMediaPlayback('https://cdn.example.com/v.m3u8').supportsPip).toBe(true);
    expect(
      generateRfc5545Ics({
        title: 'Sync',
        description: '',
        start_iso: '2026-12-15T09:00:00.000Z',
        duration_minutes: 30,
        count: 1,
      }).ics,
    ).toContain('VCALENDAR');

    const bag = new Map<string, string>();
    const nav = createNavigationStateRestorer({
      getItem: (k) => bag.get(k) ?? null,
      setItem: (k, v) => void bag.set(k, v),
      removeItem: (k) => void bag.delete(k),
    });
    nav.save({ route: '/rooms', draftTitle: 'Draft' });
    expect(nav.restore()?.route).toBe('/rooms');
    expect(
      evaluateStoreReviewEligibility({ completedMilestones: 4, lastPromptedAtIso: null, promptsThisYear: 0 }).eligible,
    ).toBe(true);
  });
});
