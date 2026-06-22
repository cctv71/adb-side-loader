import { affiliateApi } from '@/api/affiliateApi';

/**
 * Thin analytics facade. Affiliate-specific events route through the backend
 * (so impressions/clicks/conversions are attributed server-side and can't be
 * spoofed/blocked client-side). Generic product events can additionally be sent
 * to a product-analytics SDK here.
 */
export const analytics = {
  screen(name: string, params?: Record<string, unknown>) {
    // e.g. PostHog/Amplitude/Firebase. No-op stub by default.
    if (__DEV__) console.log('[analytics] screen', name, params ?? {});
  },

  event(name: string, params?: Record<string, unknown>) {
    if (__DEV__) console.log('[analytics] event', name, params ?? {});
  },

  offerImpression(offerId: string, placement: string) {
    void affiliateApi.trackImpression({ offerId, placement }).catch(() => {});
    this.event('offer_impression', { offerId, placement });
  },

  offerClick(offerId: string, placement: string, matchId?: string) {
    this.event('offer_click', { offerId, placement, matchId });
  },
};
