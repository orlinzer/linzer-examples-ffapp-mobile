import * as React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import type { DependencyStatus } from '@ffapp/contracts';
import type { RnTheme } from '@ffapp/tokens/rn';

export function Screen({ theme, children }: { theme: RnTheme; children: React.ReactNode }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.bgCanvas }}
      contentContainerStyle={{ padding: theme.space['4'], gap: theme.space['3'] }}
    >
      {children}
    </ScrollView>
  );
}

export function Card({
  theme,
  title,
  children,
}: {
  theme: RnTheme;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View
      style={{
        backgroundColor: theme.colors.bgSurface,
        borderColor: theme.colors.borderDefault,
        borderWidth: 1,
        borderRadius: theme.radius.lg,
        padding: theme.space['4'],
        gap: theme.space['2'],
      }}
    >
      <Text
        accessibilityRole="header"
        allowFontScaling
        style={{
          color: theme.colors.textPrimary,
          fontSize: theme.typography.sizes.lg,
          fontWeight: '700',
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

export function StatusBadge({
  theme,
  status,
  label,
}: {
  theme: RnTheme;
  status: DependencyStatus;
  label: string;
}) {
  const color =
    status === 'ok'
      ? theme.colors.statusSuccess
      : status === 'degraded'
        ? theme.colors.statusWarn
        : theme.colors.statusDanger;

  return (
    <View
      accessibilityRole="text"
      style={{
        borderColor: color,
        borderWidth: 1,
        borderRadius: theme.radius.full,
        paddingHorizontal: theme.space['3'],
        paddingVertical: theme.space['1'],
        alignSelf: 'flex-start',
      }}
    >
      <Text allowFontScaling style={{ color, fontWeight: '600', fontSize: theme.typography.sizes.xs }}>
        {label}
      </Text>
    </View>
  );
}

export function PrimaryButton({
  theme,
  label,
  onPress,
}: {
  theme: RnTheme;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        backgroundColor: theme.colors.accentPrimary,
        borderRadius: theme.radius.md,
        paddingHorizontal: theme.space['4'],
        paddingVertical: theme.space['3'],
        alignItems: 'center',
      }}
    >
      <Text
        allowFontScaling
        style={{
          color: theme.colors.accentText,
          fontWeight: '700',
          fontSize: theme.typography.sizes.sm,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
