import React, { useEffect } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { Button } from './Button';
import { analytics } from '@/services/analytics';
import { openAffiliateOffer } from '@/services/affiliate';
import { COMPLIANCE, RESTRICTED_FEATURES } from '@/constants';
import type { AffiliateOffer } from '@/api/types';

type Props = { offer: AffiliateOffer; placement: string; matchId?: string };

/**
 * Promotional affiliate card. Fires an impression on mount, opens a
 * server-signed tracking URL on CTA, and always shows the compliance footer.
 * Renders nothing if affiliate content is disabled for the region.
 */
export function OfferCard({ offer, placement, matchId }: Props) {
  const { colors, radius, spacing } = useTheme();

  useEffect(() => {
    if (RESTRICTED_FEATURES.showAffiliateOffers) {
      analytics.offerImpression(offer.id, placement);
    }
  }, [offer.id, placement]);

  if (!RESTRICTED_FEATURES.showAffiliateOffers) return null;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surfaceAlt, borderRadius: radius.lg, padding: spacing.lg },
      ]}
    >
      <View style={styles.top}>
        {offer.imageUrl && <Image source={{ uri: offer.imageUrl }} style={styles.logo} />}
        <View style={styles.flex}>
          <Text style={[styles.operator, { color: colors.textMuted }]}>
            {offer.operator} · Sponsored
          </Text>
          <Text style={[styles.bonus, { color: colors.text }]}>{offer.bonus}</Text>
          <Text numberOfLines={2} style={[styles.subtitle, { color: colors.textMuted }]}>
            {offer.subtitle}
          </Text>
        </View>
      </View>

      <Button
        label={offer.ctaLabel || 'Claim Offer'}
        onPress={() => openAffiliateOffer(offer, placement, matchId)}
        style={{ marginTop: 12 }}
      />

      <Pressable>
        <Text style={[styles.terms, { color: colors.textMuted }]}>
          {COMPLIANCE.ageGate} {offer.terms}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  top: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
  logo: { width: 48, height: 48, borderRadius: 12 },
  operator: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  bonus: { fontSize: 18, fontWeight: '800', marginTop: 2 },
  subtitle: { fontSize: 13, marginTop: 2 },
  terms: { fontSize: 10, marginTop: 8, lineHeight: 14 },
});
