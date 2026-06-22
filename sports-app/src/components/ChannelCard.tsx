import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Badge } from './Badge';
import type { Channel } from '@/api/types';

type Props = { channel: Channel; onPress: (c: Channel) => void };

export function ChannelCard({ channel, onPress }: Props) {
  const { colors, radius } = useTheme();
  return (
    <Pressable
      onPress={() => onPress(channel)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.md,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      {channel.logoUrl ? (
        <Image source={{ uri: channel.logoUrl }} style={styles.logo} />
      ) : (
        <View style={[styles.logo, { backgroundColor: colors.surfaceAlt }]} />
      )}
      <Text numberOfLines={1} style={[styles.name, { color: colors.text }]}>
        {channel.name}
      </Text>
      <Text style={[styles.category, { color: colors.textMuted }]}>{channel.category}</Text>
      {channel.isLive && <Badge tone="live" label="LIVE" />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 120,
    padding: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
    marginRight: 12,
  },
  logo: { width: 56, height: 56, borderRadius: 12 },
  name: { fontSize: 13, fontWeight: '700', textAlign: 'center' },
  category: { fontSize: 11 },
});
