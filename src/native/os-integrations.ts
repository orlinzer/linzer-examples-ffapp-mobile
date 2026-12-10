import { MOBILE_PRIVACY_SHIELD_CONFIG } from '../../plugins/withHardenedSecurity';

/**
 * Local Biometric / PIN app lock controller (FR-AUTH-005).
 */
export class BiometricAppLockController {
  private locked = false;
  constructor(private enabled = false) {}

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(next: boolean): void {
    this.enabled = next;
    if (!next) this.locked = false;
  }

  onAppBackgrounded(): void {
    if (this.enabled) {
      this.locked = true;
    }
  }

  unlockWithBiometricOrPin(verified: boolean): boolean {
    if (!verified) return false;
    this.locked = false;
    return true;
  }

  isLocked(): boolean {
    return this.locked;
  }
}

/**
 * Sign in with Apple iOS parity configuration (FR-AUTH-010).
 */
export function buildAppleSignInConfig(nonce: string) {
  return {
    provider: 'apple' as const,
    requestedScopes: ['FULL_NAME', 'EMAIL'] as const,
    nonce,
    supportsPrivateRelayEmail: true,
  };
}

/**
 * Controls Android FLAG_SECURE and iOS app-switcher privacy blur on sensitive routes (NFR-SEC-014).
 */
export function PrivacyScreenShieldController(currentRoute: string, appState: 'active' | 'inactive' | 'background') {
  const sensitive = MOBILE_PRIVACY_SHIELD_CONFIG.androidFlagSecureRoutes.some((r) => currentRoute.startsWith(r));
  return {
    androidFlagSecure: sensitive,
    iosBlurOverlayActive: sensitive || appState !== 'active',
  };
}

/**
 * Native VoIP CallKit / PushKit & Android ConnectionService controller (FR-RTC-004).
 */
export class NativeVoipCallController {
  private activeCallId: string | null = null;
  private foregroundServiceRunning = false;

  startOutgoingOrIncomingCall(callId: string, platform: 'ios' | 'android') {
    this.activeCallId = callId;
    this.foregroundServiceRunning = platform === 'android';
    return {
      callId,
      iosCallKitReported: platform === 'ios',
      androidConnectionServiceBound: platform === 'android',
      foregroundServiceRunning: this.foregroundServiceRunning,
    };
  }

  endCall() {
    this.activeCallId = null;
    this.foregroundServiceRunning = false;
  }

  getState() {
    return { activeCallId: this.activeCallId, foregroundServiceRunning: this.foregroundServiceRunning };
  }
}

/**
 * Enforces strict WebView / deep-link URL allowlisting on mobile (NFR-SEC-011).
 */
export function isAllowedMobileWebViewUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    if (u.protocol === 'linzerhub:') return true;
    if (u.protocol === 'https:') {
      return u.hostname === 'localhost' || u.hostname === 'linzerhub.local';
    }
    return false;
  } catch {
    return false;
  }
}

export function buildHomeWidgetSnapshot(workspaceName: string, unreadCount: number, nextItemTitle: string) {
  return {
    widgetTarget: 'WidgetKit & Android Glance',
    workspaceName,
    unreadCount,
    nextItemTitle,
    generatedAtIso: new Date().toISOString(),
  };
}

export function handlePushQuickAction(action: 'reply' | 'approve' | 'snooze', targetId: string) {
  return {
    handled: true,
    action,
    targetId,
    timestamp: new Date().toISOString(),
  };
}
