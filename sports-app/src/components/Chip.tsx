import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  const { colors, radius } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          borderRadius: radius.pill,
          backgroundColor: active ? colors.primary : colors.surfaceAlt,
        },
      ]}
    >
      <Text style={[styles.text, { color: active ? colors.primaryText : colors.textMuted }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function ChipBar<T extends { key: string; label: string }>({
  items,
  activeKey,
  onSelect,
}: {
  items: T[];
  activeKey: string;
  onSelect: (key: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.bar}
    >
      {items.map((i) => (
        <Chip
          key={i.key}
          label={i.label}
          active={i.key === activeKey}
          onPress={() => onSelect(i.key)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bar: { gap: 8, paddingVertical: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8 },
  text: { fontSize: 13, fontWeight: '700' },
});
