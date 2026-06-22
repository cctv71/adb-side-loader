import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { COMPLIANCE, RESTRICTED_FEATURES } from '@/constants';

/** Persistent responsible-gambling disclaimer shown on gambling-adjacent screens. */
export function ResponsibleGamblingBanner() {
  const { colors, radius } = useTheme();
  if (!RESTRICTED_FEATURES.showAffiliateOffers) return null;

  return (
    <View
      style={[
        styles.wrap,
        { backgroundColor: `${colors.warning}1A`, borderColor: `${colors.warning}55`, borderRadius: radius.md },
      ]}
    >
      <Text style={[styles.title, { color: colors.warning }]}>{COMPLIANCE.ageGate}</Text>
      <Text style={[styles.body, { color: colors.textMuted }]}>
        {COMPLIANCE.promoDisclaimer}
      </Text>
      <Pressable onPress={() => Linking.openURL('tel:18005224700')}>
        <Text style={[styles.help, { color: colors.accent }]}>{COMPLIANCE.helpLine}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 12, borderWidth: 1, marginVertical: 12, gap: 4 },
  title: { fontSize: 12, fontWeight: '800' },
  body: { fontSize: 11, lineHeight: 16 },
  help: { fontSize: 11, fontWeight: '700', marginTop: 4 },
});
