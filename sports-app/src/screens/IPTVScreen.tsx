import React, { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useChannels, useChannelCategories } from '@/hooks/useChannels';
import { ChannelCard } from '@/components/ChannelCard';
import { ChipBar } from '@/components/Chip';
import { SectionHeader } from '@/components/SectionHeader';
import { LoadingState, ErrorState, EmptyState } from '@/components/StateViews';
import type { Channel } from '@/api/types';

/**
 * IPTV-style channel + event listings. Shows channel directory grouped by
 * category. Streaming links (where offered) are entitlement-gated server-side
 * and only for licensed content in permitted regions.
 */
export function IPTVScreen() {
  const { colors, spacing } = useTheme();
  const [category, setCategory] = useState('all');

  const categories = useChannelCategories();
  const channels = useChannels(category === 'all' ? undefined : category);

  const chips = [
    { key: 'all', label: 'All' },
    ...(categories.data?.map((c) => ({ key: c, label: c })) ?? []),
  ];

  const onPressChannel = (_c: Channel) => {
    // Navigate to an EPG/channel detail (out of scope for starter) or open
    // the licensed player when an entitlement exists.
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
        <Text style={[styles.title, { color: colors.text }]}>Channels</Text>
        <ChipBar items={chips} activeKey={category} onSelect={setCategory} />
      </View>

      {channels.isLoading ? (
        <LoadingState />
      ) : channels.isError ? (
        <ErrorState onRetry={channels.refetch} />
      ) : !channels.data?.length ? (
        <EmptyState title="No channels" subtitle="Nothing in this category right now." />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
          <SectionHeader title="Live channels" />
          <FlatList
            horizontal
            data={channels.data.filter((c) => c.isLive)}
            keyExtractor={(c) => c.id}
            renderItem={({ item }) => <ChannelCard channel={item} onPress={onPressChannel} />}
            showsHorizontalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={{ color: colors.textMuted }}>No live channels.</Text>
            }
          />

          <View style={{ height: 20 }} />
          <SectionHeader title="All channels" />
          <View style={styles.grid}>
            {channels.data.map((c) => (
              <ChannelCard key={c.id} channel={c} onPress={onPressChannel} />
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  title: { fontSize: 28, fontWeight: '900', marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 0, rowGap: 12 },
});
