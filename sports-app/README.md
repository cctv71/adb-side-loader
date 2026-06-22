# ScorePlay — Sports / IPTV / Affiliate Mobile App

A cross-platform (iOS + Android) **React Native + Expo + TypeScript** app that
combines live sports schedules, IPTV-style channel listings, and **promotional**
affiliate sportsbook offers in a fast, phone-first UI.

> **Scope & safety note.** The gambling side is intentionally **promotional and
> informational only**. The app does **not** accept wagers or move money. It
> surfaces odds widgets and affiliate offers and hands users off to licensed,
> region-appropriate operators via tracked deep links. This keeps the app on the
> right side of App Store / Play Store policy and most gambling-advertising
> regulations. See [`COMPLIANCE.md`](./COMPLIANCE.md).

---

## 1. Tech stack & why

| Concern | Choice | Why |
| --- | --- | --- |
| Framework | **Expo (React Native) + TypeScript** | One codebase for iOS/Android, OTA updates, fast onboarding, native modules without ejecting. |
| Navigation | **React Navigation** (bottom tabs + native stack) | Standard, performant, deep-link ready. |
| Server state | **TanStack Query** | Caching, retries, background refetch, offline cache, loading/error states for free. |
| Client state | **Zustand** | Tiny, scalable, no boilerplate; great for auth/favorites/prefs. |
| Local cache | **AsyncStorage** (non-sensitive) | Expo Go compatible (no native build); persisted via Zustand middleware. |
| Secure storage | **expo-secure-store** (Keychain/Keystore) | Tokens encrypted at rest. |
| Notifications | **expo-notifications** | Push + local reminders. |
| HTTP | **axios** with a custom resilient wrapper | Interceptors, retry/backoff, 401 refresh. |

---

## 2. App architecture

```
┌──────────────────────────────────────────────────────────────┐
│                         Mobile App (RN)                        │
│                                                                │
│  Screens ── Components ── Hooks(React Query) ── Stores(Zustand)│
│                 │                  │                   │       │
│                 └──────────────┬───┘                   │       │
│                                ▼                        ▼       │
│                         API modules  ───────►  Services        │
│                    (sports/iptv/affiliate/    (storage, push,  │
│                     notifications/auth)        analytics)       │
│                                │                                │
│                          axios client                          │
│                  (auth header, retry/backoff,                  │
│                     429/5xx handling, refresh)                 │
└────────────────────────────────┬───────────────────────────── ┘
                                  │ HTTPS (user JWT only)
                                  ▼
              ┌────────────────────────────────────────┐
              │        YOUR Backend / BFF (proxy)        │
              │  • holds ALL third-party secret keys     │
              │  • normalizes provider responses         │
              │  • region-gates offers, signs tracking   │
              │  • schedules push, tracks conversions    │
              └───────┬───────────┬───────────┬─────────┘
                      ▼           ▼           ▼
              Sports data    IPTV/EPG    Affiliate networks
               provider      provider    (postbacks/S2S)
```

**Key principle: the app never talks to third-party sports/IPTV/affiliate APIs
directly.** It talks to *your* Backend-For-Frontend (BFF). That is the only way
to keep provider API keys and affiliate secrets out of the shipped bundle, to
enforce regional gating, and to attribute conversions server-side. See §6.

---

## 3. Folder structure

```
sports-app/
├─ App.tsx                     # Providers + StatusBar + RootNavigator
├─ index.ts                    # Expo entry
├─ app.json                    # Expo config (public `extra`, permissions)
├─ .env.example                # PUBLIC config only — never secrets
├─ src/
│  ├─ api/                     # REST modules (one per domain) + axios client
│  │  ├─ client.ts             # retry/backoff, 401 refresh, ApiError
│  │  ├─ types.ts              # shared domain models
│  │  ├─ sportsApi.ts          # fixtures, live scores, leagues, odds
│  │  ├─ iptvApi.ts            # channels, categories, EPG, broadcasts
│  │  ├─ affiliateApi.ts       # offers, click resolve, impressions
│  │  ├─ notificationsApi.ts   # device reg, reminders, prefs
│  │  └─ authApi.ts            # login/register/me/logout
│  ├─ components/              # reusable UI (MatchCard, OfferCard, …)
│  ├─ config/                  # env + design tokens/theme
│  ├─ constants/               # app constants, compliance strings, keys
│  ├─ hooks/                   # React Query hooks + useTheme
│  ├─ navigation/              # RootNavigator, BottomTabs, param types
│  ├─ providers/               # QueryProvider
│  ├─ screens/                 # one file per screen
│  ├─ services/                # storage, notifications, analytics, affiliate
│  ├─ store/                   # zustand stores (auth, favorites, prefs)
│  └─ utils/                   # date/format helpers
├─ README.md
└─ COMPLIANCE.md
```

---

## 4. Screen-by-screen UI plan

Bottom tab nav: **Home · Schedule · IPTV · Favorites · Profile**. Search and
Match Detail are pushed on a stack above the tabs.

| Screen | Purpose | Key elements |
| --- | --- | --- |
| **Login** (`auth/LoginScreen`) | Auth + age/terms gate | Email/password, error state, 18+ compliance line. |
| **Home** (`HomeScreen`) | Premium dashboard | Greeting, **Live now** match cards, **Featured offers**, search shortcut, responsible-gambling banner. Minimal taps to live/betting. |
| **Schedule** (`ScheduleScreen`) | Browse fixtures | Date chips (7 days) + league chips, pull-to-refresh `FlatList` of `MatchCard`s. Filters: date, league (country filter via leagues API). |
| **Match Detail** (`MatchDetailScreen`) | Single match hub | Hero scoreboard, **Remind me**, where-to-watch, **odds widget**, **related affiliate offers**, compliance banner. Records "recently viewed". |
| **IPTV** (`IPTVScreen`) | Channel/EPG directory | Category chips, live-channel rail, full channel grid (`ChannelCard`). EPG hook ready (`useEpg`). |
| **Search** (`SearchScreen`) | Find anything | Debounce-ready query → fixtures search results as cards. |
| **Favorites** (`FavoritesScreen`) | Favorites + recents | `SectionList`: starred matches + recently viewed. |
| **Profile** (`ProfileScreen`) | Account + settings | User card, **dark/light/system** theme switch, Terms/Privacy/Responsible-Gambling links, logout. |

**Style language:** bold match cards, strong hierarchy, electric-green CTA,
pill chips, dark-first palette, 48px tap targets, card-based everything.

---

## 5. API data flow

1. A screen calls a **React Query hook** (`useFixtures`, `useLiveScores`,
   `useChannels`, `useFeaturedOffers`, …).
2. The hook calls an **api module** (`sportsApi.getFixtures`) which calls
   `request()` in `api/client.ts`.
3. `client.ts` attaches the user's **JWT** (from SecureStore), applies
   **timeout**, and on failure does **exponential backoff** for
   network/`429`/`5xx`, and a **single-flight token refresh** on `401`.
4. The request hits **your BFF**, which calls the real provider with the secret
   key, normalizes the payload to our domain models, and returns it.
5. React Query **caches** the result (per `staleTime`) and keeps it for **24h**
   (`gcTime`) so the app shows cached data **offline**; it refetches on
   reconnect/foreground.

**Cache freshness** (`config/env.ts`): fixtures 30s (live polls every 30s),
channels 5m, offers 10m, leagues 60m.

**Failure handling:** every list/detail screen renders explicit
`LoadingState` / `ErrorState` (with retry) / `EmptyState`. `ApiError` carries
status + retryable flag.

---

## 6. API keys & security (read this)

- **No secret keys in the app.** Anything in the JS bundle (or `app.json
  extra`, or `.env`) is trivially extractable. Only *public* values live there.
- All sports/IPTV/affiliate provider keys live on the **BFF**. The app only ever
  holds the **user's own JWT**, stored in **SecureStore** (Keychain/Keystore),
  never in AsyncStorage.
- **Tokens:** short-lived access token + refresh token; auto-refresh on `401`.
- **Affiliate tracking URLs are signed server-side** per click (with a per-user
  `subId`) so conversions attribute correctly and links can't be tampered with.
- **Region gating** happens server-side; the app also has a client kill-switch
  (`RESTRICTED_FEATURES`) to hide odds/offers where not permitted.

---

## 7. Affiliate link placement strategy

Goal: high-intent, compliant, measurable. Placements (each tagged so analytics
can compare):

| Placement key | Where | Rationale |
| --- | --- | --- |
| `home_featured` | Home, below Live now | Catches warm users on open. |
| `match_detail` | Match Detail, under odds | **Highest intent** — user is engaged with a specific game. Offers are fetched per-match (`useMatchOffers`). |
| `iptv_sponsor` | IPTV rail (optional) | Contextual to "watch + bet". |
| `odds_widget` | Odds outcomes link to the operator | Native-feeling CTA right next to the price. |

Rules enforced in code:
- Every offer card fires an **impression** on mount (`analytics.offerImpression`)
  and resolves a **fresh signed URL** on tap (`openAffiliateOffer`), opening the
  **system browser** (no in-app wagering).
- Every offer shows **operator name + "Sponsored"**, the **bonus terms**, and
  the **18+ / responsible-gambling** line.
- Frequency/region/age gating is centralized so offers never appear to
  restricted users.

Tracked events: **impression**, **click**, **conversion** (via operator S2S
postback to the BFF). Admins edit featured offers and match highlights through
the backend admin (the app just renders `/affiliate/offers/featured`).

---

## 8. Notifications

- On login, `notificationService.registerForPush()` requests permission and
  registers the Expo push token with the BFF.
- **Match reminders** are created both server-side (authoritative, fire when app
  is closed) and as a **local fallback** (works offline).
- Promotional/featured-offer pushes require explicit **marketing opt-in**
  (`notificationsApi.updatePreferences`).

---

## 9. Building & running

### Prerequisites (one-time)
- **Node.js 18+** and **Git**
- For cloud/installable builds: an **Expo account** — `npm i -g eas-cli && eas login`
- For *local* native builds only: **Android Studio** (Android) and/or **Xcode + macOS** (iOS)

### Step 1 — Start the mock backend (so the UI shows real-looking data)
The app talks to a backend (the BFF). A ready-to-run stub lives in `mock-server/`:

```bash
cd sports-app/mock-server
npm install
npm start                    # http://localhost:4000
```

It implements every endpoint in `src/api/*` with sample fixtures, channels, and
offers (domain contract = `src/api/types.ts`).

### Step 2 — Run the app (Expo Go — fastest, no native build)
Storage uses **AsyncStorage**, so the app runs in plain **Expo Go**: install the
Expo Go app on your phone, then:

```bash
cd sports-app
npm install
cp .env.example .env
# Set API_BASE_URL so the device can reach the mock server:
#   iOS simulator / web   -> http://localhost:4000
#   Android emulator      -> http://10.0.2.2:4000
#   Physical device       -> http://<your-computer-LAN-ip>:4000
npx expo start              # press i / a, or scan the QR with Expo Go
```

Verify locally any time:
```bash
npm run typecheck           # tsc --noEmit  (passes)
npx expo export             # bundles JS for both platforms (passes)
```

### Step 3 — Build installable binaries (cloud, no Xcode/Android Studio)
`eas.json` ships with `development` / `preview` / `production` profiles:

```bash
cd sports-app
eas build -p android --profile preview   # -> installable .apk
eas build -p ios --profile preview       # -> .ipa (needs Apple Developer acct)
```
Download the artifact from the link EAS prints. (For a local native build with
the toolchains installed: `npx expo run:android` / `npx expo run:ios`.)

> **Note on "build":** `npx expo export` compiles and bundles the JS for both
> platforms — the meaningful correctness gate, and what runs in CI. Producing
> actual `.apk`/`.ipa` device binaries requires native toolchains and is done
> via `eas build` (cloud) or `expo run:*` (local).

---

## 10. Production checklist / next steps

- [ ] Implement the BFF (proxy + normalization + signed tracking + S2S postbacks).
- [ ] Add registration, age-verification (KYC) and geolocation gating.
- [ ] Add debounce + pagination (infinite query) to Search/Schedule.
- [ ] Error monitoring (Sentry) + product analytics SDK in `services/analytics`.
- [ ] EPG detail screen + licensed player integration where entitled.
- [ ] E2E tests (Maestro/Detox) and CI typecheck/lint.
- [ ] Store listings: gambling-ad declarations, age rating 17+/18+, privacy labels.
```
