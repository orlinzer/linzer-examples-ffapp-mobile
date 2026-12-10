import * as React from 'react';
import { Text, View } from 'react-native';
import { createFfappClient } from '@ffapp/api-client';
import type { AuthTokenResponse, ReadinessResponse, SystemMetaResponse, UserProfile } from '@ffapp/contracts';
import {
  createAuthSessionStore,
  createConsentStore,
  createFfappI18n,
  createWorkspaceCacheStore,
  formatRegionalDateTime,
  getDirection,
  getPermissionRationale,
  type SupportedLocale,
} from '@ffapp/core';
import { getRnTheme } from '@ffapp/tokens/rn';
import { Card, PrimaryButton, Screen, StatusBadge } from '../src/ui/primitives';

const consentStore = createConsentStore();
const authStore = createAuthSessionStore();
const workspaceCache = createWorkspaceCacheStore();

export default function HomeScreen() {
  const [themeMode, setThemeMode] = React.useState<'light' | 'dark'>('light');
  const [locale, setLocale] = React.useState<SupportedLocale>('en');
  const [meta, setMeta] = React.useState<SystemMetaResponse | null>(null);
  const [readiness, setReadiness] = React.useState<ReadinessResponse | null>(null);
  const [activeUser, setActiveUser] = React.useState<UserProfile | null>(authStore.getState().user);
  const [errorText, setErrorText] = React.useState<string | null>(null);

  const theme = getRnTheme(themeMode);
  const i18n = createFfappI18n(locale);
  const dir = getDirection(locale);
  const consent = consentStore.getState();

  const baseUrl = process.env['EXPO_PUBLIC_API_BASE_URL'] || 'https://localhost:8443';

  const loadStatus = React.useCallback(async () => {
    try {
      const client = createFfappClient({ baseUrl });
      const [metaRes, readyRes] = await Promise.all([
        client.GET('/api/v1/meta'),
        client.GET('/readyz'),
      ]);
      if (metaRes.data) setMeta(metaRes.data);
      if (readyRes.data) setReadiness(readyRes.data);
      setErrorText(null);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Unable to reach Gateway');
    }
  }, [baseUrl]);

  React.useEffect(() => {
    void loadStatus();
    return authStore.subscribe((next) => setActiveUser(next.user));
  }, [loadStatus]);

  const signInDemo = async () => {
    try {
      const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'pro@linzerhub.local', password: 'Password123!', device_name: 'Expo Mobile' }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const auth = (await res.json()) as AuthTokenResponse;
      await authStore.setSession({ user: auth.user, accessToken: auth.access_token });
      setErrorText(null);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Sign-in failed');
    }
  };

  const startGuest = async () => {
    try {
      const res = await fetch(`${baseUrl}/api/v1/auth/guest`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ display_name: 'Mobile Guest' }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const auth = (await res.json()) as AuthTokenResponse;
      await authStore.setSession({ user: auth.user, accessToken: auth.access_token });
      setErrorText(null);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Guest start failed');
    }
  };

  return (
    <Screen theme={theme}>
      <View style={{ direction: dir, gap: theme.space['3'] }}>
        <Card theme={theme} title={i18n.t('common.brand')}>
          <Text allowFontScaling style={{ color: theme.colors.textMuted }}>
            {i18n.t('common.tagline')} ({i18n.t('common.stageBadge')})
          </Text>
          <StatusBadge
            theme={theme}
            status={readiness?.status ?? 'down'}
            label={readiness ? i18n.t(`status.${readiness.status}`) : i18n.t('status.down')}
          />
          {errorText ? (
            <Text allowFontScaling style={{ color: theme.colors.statusDanger }}>
              {errorText}
            </Text>
          ) : null}
        </Card>

        {meta ? (
          <Card theme={theme} title="Architecture & Personas">
            <Text allowFontScaling style={{ color: theme.colors.textPrimary }}>
              Gateway: {meta.architecture.gateway} | BL: {meta.architecture.business_logic}
            </Text>
            <Text allowFontScaling style={{ color: theme.colors.textPrimary }}>
              {i18n.t('status.seededPersonas')}: {meta.seeded_personas}
            </Text>
          </Card>
        ) : null}

        <Card theme={theme} title="Identity & Workspace Session (Stage 3)">
          {activeUser ? (
            <>
              <Text allowFontScaling style={{ color: theme.colors.textPrimary }}>
                Signed in: {activeUser.email} ({formatRegionalDateTime(activeUser.created_at)})
              </Text>
              <Text allowFontScaling style={{ color: theme.colors.textMuted }}>
                Offline drafts cached: {Object.keys(workspaceCache.getState().drafts).length}
              </Text>
              <PrimaryButton
                theme={theme}
                label={i18n.t('auth.signOut')}
                onPress={() => {
                  void authStore.clearSession(false);
                  void workspaceCache.purgeAllUserData();
                }}
              />
            </>
          ) : (
            <>
              <PrimaryButton
                theme={theme}
                label={i18n.t('auth.signIn')}
                onPress={() => {
                  void signInDemo();
                }}
              />
              <PrimaryButton
                theme={theme}
                label={i18n.t('auth.guestMode')}
                onPress={() => {
                  void startGuest();
                }}
              />
            </>
          )}
        </Card>

        <Card theme={theme} title="Privacy, Permissions & Controls (Stage 4)">
          <Text allowFontScaling style={{ color: theme.colors.textMuted }}>
            {getPermissionRationale('notifications', locale).title} — {getPermissionRationale('notifications', locale).rationale}
          </Text>
          <Text allowFontScaling style={{ color: theme.colors.textMuted }}>
            Consent defaults: analytics={String(consent.analytics)}, replay={String(consent.replay)} · Legal: /terms · /privacy
          </Text>
          <PrimaryButton
            theme={theme}
            label={themeMode === 'light' ? i18n.t('common.themeDark') : i18n.t('common.themeLight')}
            onPress={() => setThemeMode((m) => (m === 'light' ? 'dark' : 'light'))}
          />
          <PrimaryButton
            theme={theme}
            label={i18n.t('common.localeToggle')}
            onPress={() => setLocale((l) => (l === 'en' ? 'he' : 'en'))}
          />
        </Card>
      </View>
    </Screen>
  );
}
