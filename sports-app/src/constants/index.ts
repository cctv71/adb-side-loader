export const APP_NAME = 'ScorePlay';

/** Region gate. Affiliate/gambling content only renders where permitted. */
export const RESTRICTED_FEATURES = {
  showOdds: true,
  showAffiliateOffers: true,
} as const;

/** Mandatory compliance strings surfaced across the app. */
export const COMPLIANCE = {
  ageGate: '18+ only. Gambling can be addictive. Please play responsibly.',
  promoDisclaimer:
    'Promotional content. ScorePlay does not accept wagers. Offers are provided by licensed third-party operators and may be subject to terms and regional restrictions.',
  helpLine: 'Need help? Call the National Problem Gambling Helpline: 1-800-522-4700.',
} as const;

export const STORAGE_KEYS = {
  authToken: 'auth.token',
  refreshToken: 'auth.refreshToken',
  favorites: 'prefs.favorites',
  recentlyViewed: 'prefs.recentlyViewed',
  themeMode: 'prefs.themeMode',
} as const;
