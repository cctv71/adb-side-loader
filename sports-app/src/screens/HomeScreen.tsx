import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/authStore';
import { useLiveScores } from '@/hooks/useFixtures';
import { useFeaturedOffers } from '@/hooks/useOffers';
import { MatchCard } from '@/components/MatchCard';
import { OfferCard } from '@/components/OfferCard';
import { SectionHeader } from '@/components/SectionHeader';
import { LoadingState, ErrorState, EmptyState } from '@/components/StateViews';
import { ResponsibleGamblingBanner } from '@/components/ResponsibleGamblingBanner';
import { APP_NAME } from '@/constants';
import type { RootStackParamList } from '@/navigation/types';
import type { Match } from '@/api/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/** Clean dashboard: greeting, live now, featured offer, quick links. */
export function HomeScreen() {
  const { colors, spacing } = useTheme();
  const nav = useNavigation<Nav>();
  const user = useAuthStore((s) => s.user);

  const live = useLiveScores();
  const offers = useFeaturedOffers();

  const openMatch = (m: Match) => nav.navigate('MatchDetail', { matchId: m.id });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.hello, { color: colors.textMuted }]}>{APP_NAME}</Text>
            <Text style={[styles.name, { color: colors.text }]}>
              Hi {user?.displayName ?? 'there'} 👋
            </Text>
          </View>
          <Pressable onPress={() => nav.navigate('Search')} hitSlop={8}>
            <Text style={{ fontSize: 22 }}>🔍</Text>
          </Pressable>
        </View>

        <SectionHeader
          title="🔴 Live now"
          actionLabel="Schedule"
          onAction={() => nav.getParent()?.navigate('Tabs', { screen: 'Schedule' })}
        />
        {live.isLoading ? (
          <LoadingState />
        ) : live.isError ? (
          <ErrorState onRetry={live.refetch} />
        ) : !live.data?.length ? (
          <EmptyState title="No live matches" subtitle="Check the schedule for what's next." />
        ) : (
          live.data.slice(0, 4).map((m) => (
            <MatchCard key={m.id} match={m} onPress={openMatch} />
          ))
        )}

        <SectionHeader title="🎁 Featured offers" />
        {offers.data?.slice(0, 2).map((o) => (
          <OfferCard key={o.id} offer={o} placement="home_featured" />
        ))}

        <ResponsibleGamblingBanner />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  hello: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  name: { fontSize: 24, fontWeight: '800' },
});
