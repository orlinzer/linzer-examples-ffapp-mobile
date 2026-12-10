import { describe, expect, it } from 'vitest';
import {
  EU_AI_ACT_ART50_NOTICE,
  computeAdaptiveSimulcastLayer,
  createConsentStore,
  createEntitlementStore,
  createWorkspaceCacheStore,
  evaluateRecordingBanner,
  evaluateRolloutFlag,
  formatCitationLabel,
  formatRegionalDateTime,
  getDirection,
  getPermissionRationale,
  isSemverAtLeast,
  parseSseChunk,
  resolveAudioOnlyFallback,
  scrubPiiObject,
  scrubPiiString,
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
});
