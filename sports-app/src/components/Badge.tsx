import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

type Props = { label: string; tone?: 'default' | 'live' | 'success' | 'warning' };

export function Badge({ label, tone = 'default' }: Props) {
  const { colors, radius } = useTheme();
  const toneColor = {
    default: colors.textMuted,
    live: colors.live,
    success: colors.success,
    warning: colors.warning,
  }[tone];

  return (
    <View
      style={[
        styles.badge,
        { borderRadius: radius.pill, backgroundColor: `${toneColor}22` },
      ]}
    >
      {tone === 'live' && <View style={[styles.dot, { backgroundColor: toneColor }]} />}
      <Text style={[styles.text, { color: toneColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 4,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
});
