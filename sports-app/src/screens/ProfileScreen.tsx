import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/authStore';
import { usePreferencesStore, type ThemeMode } from '@/store/preferencesStore';
import { Button } from '@/components/Button';
import { ChipBar } from '@/components/Chip';
import { ResponsibleGamblingBanner } from '@/components/ResponsibleGamblingBanner';

export function ProfileScreen() {
  const { colors, spacing, radius } = useTheme();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const themeMode = usePreferencesStore((s) => s.themeMode);
  const setThemeMode = usePreferencesStore((s) => s.setThemeMode);

  const Row = ({ label, onPress }: { label: string; onPress: () => void }) => (
    <Pressable
      onPress={onPress}
      style={[styles.row, { borderBottomColor: colors.border }]}
    >
      <Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text>
      <Text style={{ color: colors.textMuted }}>›</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
          <Text style={[styles.name, { color: colors.text }]}>{user?.displayName}</Text>
          <Text style={{ color: colors.textMuted }}>{user?.email}</Text>
          <Text style={[styles.region, { color: colors.textMuted }]}>
            Region: {user?.region ?? '—'} · {user?.ageVerified ? 'Age verified ✅' : 'Age unverified'}
          </Text>
        </View>

        <Text style={[styles.section, { color: colors.text }]}>Appearance</Text>
        <ChipBar
          items={[
            { key: 'system', label: 'System' },
            { key: 'light', label: 'Light' },
            { key: 'dark', label: 'Dark' },
          ]}
          activeKey={themeMode}
          onSelect={(k) => setThemeMode(k as ThemeMode)}
        />

        <Text style={[styles.section, { color: colors.text }]}>Legal & support</Text>
        <Row label="Terms of Service" onPress={() => Linking.openURL('https://example.com/terms')} />
        <Row label="Privacy Policy" onPress={() => Linking.openURL('https://example.com/privacy')} />
        <Row
          label="Responsible Gambling"
          onPress={() => Linking.openURL('https://example.com/responsible-gambling')}
        />

        <ResponsibleGamblingBanner />

        <Button label="Log out" variant="ghost" onPress={logout} style={{ marginTop: 12 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  card: { padding: 20, marginBottom: 20, gap: 4 },
  name: { fontSize: 22, fontWeight: '800' },
  region: { fontSize: 12, marginTop: 8 },
  section: { fontSize: 16, fontWeight: '800', marginTop: 16, marginBottom: 8 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  rowLabel: { fontSize: 15, fontWeight: '600' },
});
