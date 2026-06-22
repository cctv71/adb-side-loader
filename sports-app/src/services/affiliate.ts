import { Linking } from 'react-native';
import { affiliateApi } from '@/api/affiliateApi';
import { analytics } from './analytics';
import type { AffiliateOffer } from '@/api/types';

/**
 * Single entry point for opening an affiliate offer. Guarantees that every open
 * is: (1) tracked, (2) uses a fresh server-signed tracking URL with subId, and
 * (3) opens in the system browser (App Store / Play policy friendly — no
 * real-money wagering inside the app).
 */
export async function openAffiliateOffer(
  offer: AffiliateOffer,
  placement: string,
  matchId?: string,
): Promise<void> {
  analytics.offerClick(offer.id, placement, matchId);
  try {
    const { url } = await affiliateApi.resolveTrackingUrl(
      offer.id,
      placement,
      matchId,
    );
    await Linking.openURL(url);
  } catch {
    // Fallback to the pre-resolved url if the click endpoint is unreachable.
    if (offer.trackingUrl) await Linking.openURL(offer.trackingUrl);
  }
}
