import React, { useEffect } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import { useTheme } from '@/hooks/useTheme';
import { useMatch, useMatchOdds } from '@/hooks/useFixtures';
import { useMatchOffers } from '@/hooks/useOffers';
import { useFavoritesStore } from '@/store/favoritesStore';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { OfferCard } from '@/components/OfferCard';
import { SectionHeader } from '@/components/SectionHeader';
import { LoadingState, ErrorState } from '@/components/StateViews';
import { ResponsibleGamblingBanner } from '@/components/ResponsibleGamblingBanner';
import { notificationService } from '@/services/notifications';
import { RESTRICTED_FEATURES } from '@/constants';
import { formatKickoff, formatDayLabel } from '@/utils/date';
import type { RootStackParamList } from '@/navigation/types';

type R = RouteProp<RootStackParamList, 'MatchDetail'>;

export function MatchDetailScreen() {
  const { colors, spacing, radius } = useTheme();
  const { params } = useRoute<R>();
  const match = useMatch(params.matchId);
  const odds = useMatchOdds(params.matchId);
  const offers = useMatchOffers(params.matchId);
  const addRecent = useFavoritesStore((s) => s.addRecentlyViewed);

  useEffect(() => {
    if (match.data) addRecent(match.data);
  }, [match.data, addRecent]);

  if (match.isLoading) return <LoadingState />;
  if (match.isError || !match.data) return <ErrorState onRetry={match.refetch} />;

  const m = match.data;
  const live = m.status === 'live';

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg }}
    >
      <View style={[styles.hero, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
        <Text style={[styles.league, { color: colors.textMuted }]}>{m.league.name}</Text>
        <View style={styles.teams}>
          <Team name={m.home.shortName} logo={m.home.logoUrl} />
          <View style={styles.center}>
            {live ? (
              <>
                <Text style={[styles.score, { color: colors.text }]}>
                  {m.score?.home ?? 0} - {m.score?.away ?? 0}
                </Text>
                <Badge tone="live" label={m.minute ? `${m.minute}'` : 'LIVE'} />
              </>
            ) : (
              <>
                <Text style={[styles.kickoff, { color: colors.text }]}>
                  {formatKickoff(m.kickoff)}
                </Text>
                <Text style={[styles.day, { color: colors.textMuted }]}>
                  {formatDayLabel(m.kickoff)}
                </Text>
              </>
            )}
          </View>
          <Team name={m.away.shortName} logo={m.away.logoUrl} />
        </View>
        {m.venue && <Text style={[styles.venue, { color: colors.textMuted }]}>📍 {m.venue}</Text>}
      </View>

      {!live && (
        <Button
          label="🔔 Remind me"
          variant="secondary"
          style={{ marginTop: 12 }}
          onPress={() =>
            notificationService.scheduleMatchReminder({
              matchId: m.id,
              kickoff: m.kickoff,
              title: `${m.home.shortName} vs ${m.away.shortName}`,
            })
          }
        />
      )}

      {m.broadcasters?.length ? (
        <>
          <SectionHeader title="📺 Where to watch" />
          <Text style={[styles.broadcasters, { color: colors.text }]}>
            {m.broadcasters.join(' · ')}
          </Text>
        </>
      ) : null}

      {RESTRICTED_FEATURES.showOdds && odds.data?.length ? (
        <>
          <SectionHeader title="📊 Odds" />
          {odds.data.map((w) => (
            <View
              key={`${w.operator}-${w.market}`}
              style={[styles.oddsRow, { backgroundColor: colors.surfaceAlt, borderRadius: radius.md }]}
            >
              <Text style={[styles.market, { color: colors.textMuted }]}>
                {w.operator} · {w.market}
              </Text>
              <View style={styles.outcomes}>
                {w.outcomes.map((o) => (
                  <View
                    key={o.label}
                    style={[styles.outcome, { borderColor: colors.border, borderRadius: radius.sm }]}
                  >
                    <Text style={[styles.outcomeLabel, { color: colors.textMuted }]}>{o.label}</Text>
                    <Text style={[styles.outcomePrice, { color: colors.primary }]}>{o.price}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </>
      ) : null}

      {offers.data?.length ? (
        <>
          <SectionHeader title="🎁 Related offers" />
          {offers.data.map((o) => (
            <OfferCard key={o.id} offer={o} placement="match_detail" matchId={m.id} />
          ))}
        </>
      ) : null}

      <ResponsibleGamblingBanner />
    </ScrollView>
  );
}

function Team({ name, logo }: { name: string; logo?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.team}>
      {logo ? (
        <Image source={{ uri: logo }} style={styles.teamLogo} />
      ) : (
        <View style={[styles.teamLogo, { backgroundColor: colors.surfaceAlt }]} />
      )}
      <Text numberOfLines={1} style={[styles.teamName, { color: colors.text }]}>
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { padding: 20, alignItems: 'center' },
  league: { fontSize: 12, fontWeight: '700', marginBottom: 16 },
  teams: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' },
  team: { alignItems: 'center', gap: 8, width: 90 },
  teamLogo: { width: 56, height: 56, borderRadius: 28 },
  teamName: { fontSize: 14, fontWeight: '800' },
  center: { alignItems: 'center', gap: 6 },
  score: { fontSize: 34, fontWeight: '900' },
  kickoff: { fontSize: 24, fontWeight: '900' },
  day: { fontSize: 12, fontWeight: '600' },
  venue: { fontSize: 12, marginTop: 16 },
  broadcasters: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  oddsRow: { padding: 12, marginBottom: 10 },
  market: { fontSize: 12, fontWeight: '700', marginBottom: 8 },
  outcomes: { flexDirection: 'row', gap: 8 },
  outcome: { flex: 1, borderWidth: 1, padding: 10, alignItems: 'center', gap: 2 },
  outcomeLabel: { fontSize: 12, fontWeight: '600' },
  outcomePrice: { fontSize: 16, fontWeight: '800' },
});
