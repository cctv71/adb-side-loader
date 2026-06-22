import React, { useState } from 'react';
import { FlatList, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '@/hooks/useTheme';
import { useFixtures } from '@/hooks/useFixtures';
import { MatchCard } from '@/components/MatchCard';
import { LoadingState, EmptyState } from '@/components/StateViews';
import type { RootStackParamList } from '@/navigation/types';
import type { Match } from '@/api/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function SearchScreen() {
  const { colors, spacing, radius } = useTheme();
  const nav = useNavigation<Nav>();
  const [query, setQuery] = useState('');

  // Debounced query would be added in production; kept simple for the starter.
  const results = useFixtures({ query: query.length >= 2 ? query : undefined });
  const openMatch = (m: Match) => nav.navigate('MatchDetail', { matchId: m.id });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <View style={{ padding: spacing.lg }}>
        <TextInput
          autoFocus
          placeholder="Search teams, leagues, matches…"
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
          style={{
            backgroundColor: colors.surface,
            color: colors.text,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: radius.md,
            padding: spacing.md,
            minHeight: 48,
          }}
        />
      </View>

      {query.length < 2 ? (
        <EmptyState title="Search ScorePlay" subtitle="Type at least 2 characters." />
      ) : results.isLoading ? (
        <LoadingState />
      ) : !results.data?.data.length ? (
        <EmptyState title="No results" subtitle={`Nothing matched "${query}".`} />
      ) : (
        <FlatList
          data={results.data.data}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => <MatchCard match={item} onPress={openMatch} />}
          contentContainerStyle={{ paddingHorizontal: spacing.lg }}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ safe: { flex: 1 } });
