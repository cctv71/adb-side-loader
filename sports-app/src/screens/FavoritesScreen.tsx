import React from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '@/hooks/useTheme';
import { useFavoritesStore } from '@/store/favoritesStore';
import { MatchCard } from '@/components/MatchCard';
import { EmptyState } from '@/components/StateViews';
import type { RootStackParamList } from '@/navigation/types';
import type { Match } from '@/api/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/** Favorites + recently viewed in one screen. */
export function FavoritesScreen() {
  const { colors, spacing } = useTheme();
  const nav = useNavigation<Nav>();
  const recentlyViewed = useFavoritesStore((s) => s.recentlyViewed);
  const favoriteMatchIds = useFavoritesStore((s) => s.favoriteMatchIds);

  const openMatch = (m: Match) => nav.navigate('MatchDetail', { matchId: m.id });

  // Favorited matches are resolved from the recentlyViewed cache here; a
  // production build would fetch full details by id via a useMatches(ids) hook.
  const favorites = recentlyViewed.filter((m) => favoriteMatchIds.includes(m.id));

  const sections = [
    { title: '★ Favorites', data: favorites },
    { title: '🕓 Recently viewed', data: recentlyViewed },
  ].filter((s) => s.data.length > 0);

  if (!sections.length) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
        <EmptyState
          title="Nothing here yet"
          subtitle="Star matches and they'll show up here."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <SectionList
        sections={sections}
        keyExtractor={(m, i) => `${m.id}-${i}`}
        renderItem={({ item }) => <MatchCard match={item} onPress={openMatch} />}
        renderSectionHeader={({ section }) => (
          <View style={{ backgroundColor: colors.background, paddingVertical: 6 }}>
            <Text style={[styles.header, { color: colors.text }]}>{section.title}</Text>
          </View>
        )}
        contentContainerStyle={{ padding: spacing.lg }}
        stickySectionHeadersEnabled={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
});
