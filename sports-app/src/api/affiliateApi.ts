import { request } from './client';
import type { AffiliateOffer, ID } from './types';

export type ImpressionEvent = {
  offerId: ID;
  placement: string; // 'home_carousel' | 'match_detail' | ...
};

export type ClickEvent = ImpressionEvent & { matchId?: ID };

/**
 * Affiliate gambling offers + click/impression/conversion tracking.
 *
 * Tracking links are NEVER hardcoded in the app. The backend stamps each
 * trackingUrl with the affiliate id + a per-user/per-click subId so conversions
 * can be attributed. The app only renders offers permitted in the user's region
 * (server-filtered) and reports interaction events back for analytics.
 */
export const affiliateApi = {
  getFeaturedOffers() {
    return request<AffiliateOffer[]>({
      url: '/affiliate/offers/featured',
      method: 'GET',
    });
  },

  getOffersForMatch(matchId: ID) {
    return request<AffiliateOffer[]>({
      url: `/affiliate/offers`,
      method: 'GET',
      params: { matchId },
    });
  },

  /** Resolve a fresh, signed tracking URL right before opening it. */
  resolveTrackingUrl(offerId: ID, placement: string, matchId?: ID) {
    return request<{ url: string }>({
      url: `/affiliate/offers/${offerId}/click`,
      method: 'POST',
      data: { placement, matchId } satisfies Omit<ClickEvent, 'offerId'>,
    });
  },

  trackImpression(event: ImpressionEvent) {
    return request<void>({
      url: '/affiliate/impressions',
      method: 'POST',
      data: event,
    });
  },
};
