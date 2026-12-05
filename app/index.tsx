import * as React from 'react';
import { Text, View } from 'react-native';
import { createFfappClient } from '@ffapp/api-client';
import type { ReadinessResponse, SystemMetaResponse } from '@ffapp/contracts';
import { createConsentStore, createFfappI18n, getDirection, type SupportedLocale } from '@ffapp/core';
import { getRnTheme } from '@ffapp/tokens/rn';
import { Card, PrimaryButton, Screen, StatusBadge } from '../src/ui/primitives';

const consentStore = createConsentStore();

export default function HomeScreen() {
  const [themeMode, setThemeMode] = React.useState<'light' | 'dark'>('light');
  const [locale, setLocale] = React.useState<SupportedLocale>('en');
  const [meta, setMeta] = React.useState<SystemMetaResponse | null>(null);
  const [readiness, setReadiness] = React.useState<ReadinessResponse | null>(null);
  const [errorText, setErrorText] = React.useState<string | null>(null);

  const theme = getRnTheme(themeMode);
  const i18n = createFfappI18n(locale);
  const dir = getDirection(locale);
  const consent = consentStore.getState();

  const loadStatus = React.useCallback(async () => {
    const baseUrl = process.env['EXPO_PUBLIC_API_BASE_URL'] || 'https://localhost:8443';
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
  }, []);

  React.useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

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

        <Card theme={theme} title="Privacy & Controls">
          <Text allowFontScaling style={{ color: theme.colors.textMuted }}>
            Consent defaults: analytics={String(consent.analytics)}, replay={String(consent.replay)}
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
