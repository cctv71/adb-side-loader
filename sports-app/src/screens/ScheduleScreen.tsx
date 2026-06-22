import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '@/hooks/useTheme';
import { useFixtures, useLeagues } from '@/hooks/useFixtures';
import { MatchCard } from '@/components/MatchCard';
import { ChipBar } from '@/components/Chip';
import { LoadingState, ErrorState, EmptyState } from '@/components/StateViews';
import { nextDates, todayISODate } from '@/utils/date';
import type { RootStackParamList } from '@/navigation/types';
import type { Match } from '@/api/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/** Sports schedule with date + league filters. */
export function ScheduleScreen() {
  const { colors, spacing } = useTheme();
  const nav = useNavigation<Nav>();

  const [date, setDate] = useState(todayISODate());
  const [leagueId, setLeagueId] = useState<string>('all');

  const dates = useMemo(() => nextDates(7), []);
  const leagues = useLeagues();
  const fixtures = useFixtures({
    date,
    leagueId: leagueId === 'all' ? undefined : leagueId,
  });

  const leagueChips = useMemo(
    () => [
      { key: 'all', label: 'All leagues' },
      ...(leagues.data?.map((l) => ({ key: l.id, label: l.name })) ?? []),
    ],
    [leagues.data],
  );

  const openMatch = (m: Match) => nav.navigate('MatchDetail', { matchId: m.id });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
        <Text style={[styles.title, { color: colors.text }]}>Schedule</Text>
        <ChipBar
          items={dates.map((d) => ({ key: d.iso, label: d.label }))}
          activeKey={date}
          onSelect={setDate}
        />
        <ChipBar items={leagueChips} activeKey={leagueId} onSelect={setLeagueId} />
      </View>

      {fixtures.isLoading ? (
        <LoadingState />
      ) : fixtures.isError ? (
        <ErrorState onRetry={fixtures.refetch} />
      ) : !fixtures.data?.data.length ? (
        <EmptyState title="No matches" subtitle="Try another date or league." />
      ) : (
        <FlatList
          data={fixtures.data.data}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => <MatchCard match={item} onPress={openMatch} />}
          contentContainerStyle={{ padding: spacing.lg }}
          refreshing={fixtures.isRefetching}
          onRefresh={fixtures.refetch}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  title: { fontSize: 28, fontWeight: '900', marginBottom: 12 },
});
