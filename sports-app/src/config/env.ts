import Constants from 'expo-constants';

/**
 * Centralized, type-safe access to public runtime config.
 *
 * IMPORTANT: Only *public* values belong here. Secret API keys for third-party
 * sports/IPTV/affiliate providers must live behind the backend proxy (BFF) and
 * are never shipped in the app bundle. See README "API keys & security".
 */
type AppExtra = {
  apiBaseUrl?: string;
  analyticsPublicKey?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as AppExtra;

export const env = {
  apiBaseUrl: extra.apiBaseUrl ?? 'https://api.example-scoreplay.com',
  analyticsPublicKey: extra.analyticsPublicKey ?? '',
  // Network behavior tuning.
  requestTimeoutMs: 12_000,
  maxRetries: 3,
  // Cache freshness windows (ms).
  staleTimes: {
    fixtures: 30_000, // live data ages fast
    leagues: 60 * 60_000,
    channels: 5 * 60_000,
    offers: 10 * 60_000,
  },
} as const;
