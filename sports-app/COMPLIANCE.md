# Compliance & Responsible Gambling

This app promotes third-party, licensed gambling operators. It does **not**
operate a sportsbook, hold player funds, or accept wagers. Treat everything
below as product requirements, not legal advice — engage qualified counsel for
each market you launch in.

## Core stance

- **Promotional/informational only.** Odds are shown as widgets; betting happens
  off-app, on the licensed operator's own platform, reached via a tracked link
  opened in the system browser.
- **No real-money wagering inside the app.** This is the single most important
  rule for App Store / Play Store approval and for limiting regulatory exposure.

## Mandatory in-app elements (already wired in code)

- **18+ (or 21+ where required) age gate** — `COMPLIANCE.ageGate`, shown on
  Login, every `OfferCard`, and the `ResponsibleGamblingBanner`.
- **Promotional disclaimer** — `COMPLIANCE.promoDisclaimer`: states the app
  doesn't take bets and offers come from licensed third parties subject to terms
  and regional restrictions.
- **Problem-gambling helpline** — `COMPLIANCE.helpLine` (tap-to-call), in the
  banner and Profile.
- **Terms, Privacy Policy, Responsible Gambling pages** — linked from Profile.
- **Responsible-gambling banner** on every gambling-adjacent screen (Home,
  Match Detail, Profile).

## Gating (enforced server-side, with a client kill-switch)

- **Geo / region gating:** the BFF only returns offers permitted in the user's
  verified region; `RESTRICTED_FEATURES` can hide odds/offers app-wide.
- **Age verification:** `UserProfile.ageVerified`; gambling content should be
  withheld until verified (KYC) in regulated markets.
- **Marketing opt-in:** promotional pushes require explicit consent
  (`notifications/preferences`).

## Advertising standards (apply per market)

- Clearly label promos as **"Sponsored"** with operator identity (done in
  `OfferCard`).
- Show **bonus terms** ("T&Cs apply", wagering requirements) next to every offer.
- Never imply guaranteed wins, target minors, or use language that pressures
  vulnerable users.
- Honor jurisdiction-specific rules (e.g. UK GAMSTOP/whistle-to-whistle ban,
  US state-by-state legality, EU/▪ national licensing, Google/Apple gambling
  policies requiring per-country allow-listing and app declarations).

## Store policy notes

- **Apple:** real-money gaming apps need to be free, geo-restricted, and
  submitted by the licensed operator — which is why this app stays
  *promotional*. Declare gambling content; expect a 17+ rating.
- **Google Play:** gambling-ads and real-money apps require per-country approval
  and declarations; keep wagering out of the app.

## Data & privacy

- Tokens in SecureStore; no secrets in the bundle.
- Disclose affiliate tracking and analytics in the Privacy Policy; provide
  opt-out where required (GDPR/CCPA), and an ATT prompt on iOS (configured in
  `app.json`).
