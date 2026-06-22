import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useFavoritesStore } from '@/store/favoritesStore';
import { Badge } from './Badge';
import { formatKickoff } from '@/utils/date';
import type { Match } from '@/api/types';

type Props = { match: Match; onPress: (m: Match) => void };

/** Bold, card-based match row — the core repeating unit across the app. */
export function MatchCard({ match, onPress }: Props) {
  const { colors, radius, spacing } = useTheme();
  const isFav = useFavoritesStore((s) => s.favoriteMatchIds.includes(match.id));
  const toggle = useFavoritesStore((s) => s.toggleMatch);
  const live = match.status === 'live';

  return (
    <Pressable
      onPress={() => onPress(match)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderColor: colors.border,
          padding: spacing.lg,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.league}>
          {match.league.logoUrl && (
            <Image source={{ uri: match.league.logoUrl }} style={styles.leagueLogo} />
          )}
          <Text numberOfLines={1} style={[styles.leagueText, { color: colors.textMuted }]}>
            {match.league.name}
          </Text>
        </View>
        {live ? (
          <Badge tone="live" label={match.minute ? `${match.minute}'` : 'LIVE'} />
        ) : (
          <Text style={[styles.time, { color: colors.text }]}>
            {formatKickoff(match.kickoff)}
          </Text>
        )}
      </View>

      <View style={styles.body}>
        <TeamRow team={match.home} score={match.score?.home} live={live} />
        <TeamRow team={match.away} score={match.score?.away} live={live} />
      </View>

      <View style={styles.footer}>
        <Text numberOfLines={1} style={[styles.meta, { color: colors.textMuted }]}>
          {match.broadcasters?.length ? `📺 ${match.broadcasters[0]}` : match.venue ?? ''}
        </Text>
        <Pressable onPress={() => toggle(match.id)} hitSlop={10}>
          <Text style={{ fontSize: 18 }}>{isFav ? '★' : '☆'}</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

function TeamRow({
  team,
  score,
  live,
}: {
  team: Match['home'];
  score?: number;
  live: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.teamRow}>
      <View style={styles.teamInfo}>
        {team.logoUrl ? (
          <Image source={{ uri: team.logoUrl }} style={styles.teamLogo} />
        ) : (
          <View style={[styles.teamLogo, { backgroundColor: colors.surfaceAlt }]} />
        )}
        <Text numberOfLines={1} style={[styles.teamName, { color: colors.text }]}>
          {team.name}
        </Text>
      </View>
      <Text style={[styles.score, { color: live ? colors.primary : colors.text }]}>
        {score ?? '-'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, marginBottom: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  league: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, marginRight: 8 },
  leagueLogo: { width: 16, height: 16, borderRadius: 4 },
  leagueText: { fontSize: 12, fontWeight: '600' },
  time: { fontSize: 13, fontWeight: '700' },
  body: { marginVertical: 12, gap: 10 },
  teamRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  teamInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  teamLogo: { width: 26, height: 26, borderRadius: 13 },
  teamName: { fontSize: 15, fontWeight: '700', flex: 1 },
  score: { fontSize: 18, fontWeight: '800', minWidth: 24, textAlign: 'right' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  meta: { fontSize: 12, flex: 1, marginRight: 8 },
});
