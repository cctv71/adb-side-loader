/**
 * ScorePlay mock BFF.
 *
 * A tiny Express stub implementing the endpoints the app calls (see
 * ../src/api/*). Returns sample data shaped to ../src/api/types.ts so the UI
 * renders real-looking content end-to-end without a real backend.
 *
 *   cd mock-server && npm install && npm start   # http://localhost:4000
 *
 * Point the app at it via API_BASE_URL:
 *   - iOS simulator / web:   http://localhost:4000
 *   - Android emulator:      http://10.0.2.2:4000
 *   - Physical device:       http://<your-LAN-ip>:4000
 */
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ---------- sample data ----------
const leagues = [
  { id: 'pl', name: 'Premier League', country: 'England', logoUrl: 'https://picsum.photos/seed/pl/64' },
  { id: 'laliga', name: 'La Liga', country: 'Spain', logoUrl: 'https://picsum.photos/seed/laliga/64' },
  { id: 'nba', name: 'NBA', country: 'USA', logoUrl: 'https://picsum.photos/seed/nba/64' },
];

const team = (id, name, short) => ({
  id,
  name,
  shortName: short,
  logoUrl: `https://picsum.photos/seed/${id}/64`,
});

const teams = {
  ars: team('ars', 'Arsenal', 'ARS'),
  che: team('che', 'Chelsea', 'CHE'),
  rma: team('rma', 'Real Madrid', 'RMA'),
  fcb: team('fcb', 'Barcelona', 'BAR'),
  lal: team('lal', 'LA Lakers', 'LAL'),
  bos: team('bos', 'Boston Celtics', 'BOS'),
};

const iso = (dayOffset, hour, min = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, min, 0, 0);
  return d.toISOString();
};

const matches = [
  {
    id: 'm1',
    league: leagues[0],
    home: teams.ars,
    away: teams.che,
    kickoff: iso(0, new Date().getHours()), // "live-ish" today
    status: 'live',
    minute: 67,
    score: { home: 2, away: 1 },
    venue: 'Emirates Stadium',
    broadcasters: ['Sky Sports', 'Peacock'],
  },
  {
    id: 'm2',
    league: leagues[1],
    home: teams.rma,
    away: teams.fcb,
    kickoff: iso(0, 21),
    status: 'scheduled',
    venue: 'Santiago Bernabéu',
    broadcasters: ['ESPN+'],
  },
  {
    id: 'm3',
    league: leagues[2],
    home: teams.lal,
    away: teams.bos,
    kickoff: iso(1, 20),
    status: 'scheduled',
    venue: 'Crypto.com Arena',
    broadcasters: ['TNT'],
  },
  {
    id: 'm4',
    league: leagues[0],
    home: teams.che,
    away: teams.ars,
    kickoff: iso(2, 17, 30),
    status: 'scheduled',
    venue: 'Stamford Bridge',
    broadcasters: ['Sky Sports'],
  },
];

const channels = [
  { id: 'c1', name: 'Sky Sports', category: 'Sports', isLive: true, logoUrl: 'https://picsum.photos/seed/sky/64' },
  { id: 'c2', name: 'ESPN', category: 'Sports', isLive: true, logoUrl: 'https://picsum.photos/seed/espn/64' },
  { id: 'c3', name: 'TNT', category: 'Basketball', isLive: false, logoUrl: 'https://picsum.photos/seed/tnt/64' },
  { id: 'c4', name: 'Peacock', category: 'Soccer', isLive: false, logoUrl: 'https://picsum.photos/seed/pck/64' },
];

const offers = [
  {
    id: 'o1',
    operator: 'BetExample',
    title: 'Welcome bonus',
    subtitle: 'New customers only. Min deposit applies.',
    bonus: 'Bet $5, Get $150',
    imageUrl: 'https://picsum.photos/seed/o1/96',
    ctaLabel: 'Claim Offer',
    trackingUrl: 'https://example.com/go/o1',
    terms: 'T&Cs apply. 1x wagering. New players only.',
    regions: ['US', 'GB'],
  },
  {
    id: 'o2',
    operator: 'OddsKing',
    title: 'Boosted odds',
    subtitle: 'Top match odds boost this weekend.',
    bonus: 'Up to $250 in bonus bets',
    imageUrl: 'https://picsum.photos/seed/o2/96',
    ctaLabel: 'Bet Now',
    trackingUrl: 'https://example.com/go/o2',
    terms: 'T&Cs apply. 21+ where applicable.',
    regions: ['US'],
  },
];

const user = {
  id: 'u1',
  email: 'demo@scoreplay.app',
  displayName: 'Demo User',
  region: 'US',
  ageVerified: true,
};

const session = { token: 'mock-access-token', refreshToken: 'mock-refresh-token', user };

// ---------- auth ----------
app.post('/auth/login', (_req, res) => res.json(session));
app.post('/auth/register', (req, res) =>
  res.json({ ...session, user: { ...user, displayName: req.body.displayName || user.displayName } }),
);
app.post('/auth/refresh', (_req, res) =>
  res.json({ token: session.token, refreshToken: session.refreshToken }),
);
app.get('/auth/me', (_req, res) => res.json(user));
app.post('/auth/logout', (_req, res) => res.status(204).end());

// ---------- sports ----------
app.get('/sports/fixtures', (req, res) => {
  const { date, leagueId, query } = req.query;
  let data = matches;
  if (date) data = data.filter((m) => m.kickoff.slice(0, 10) === date);
  if (leagueId) data = data.filter((m) => m.league.id === leagueId);
  if (query) {
    const q = String(query).toLowerCase();
    data = matches.filter((m) =>
      [m.home.name, m.away.name, m.league.name].some((s) => s.toLowerCase().includes(q)),
    );
  }
  res.json({ data, page: 1, pageSize: data.length, total: data.length });
});

app.get('/sports/fixtures/live', (_req, res) =>
  res.json(matches.filter((m) => m.status === 'live')),
);

app.get('/sports/fixtures/:id/odds', (req, res) =>
  res.json([
    {
      matchId: req.params.id,
      operator: 'BetExample',
      market: 'Match Result',
      outcomes: [
        { label: 'Home', price: 2.1 },
        { label: 'Draw', price: 3.4 },
        { label: 'Away', price: 3.0 },
      ],
      affiliateOfferId: 'o1',
    },
  ]),
);

app.get('/sports/fixtures/:id', (req, res) => {
  const m = matches.find((x) => x.id === req.params.id);
  return m ? res.json(m) : res.status(404).json({ message: 'Match not found' });
});

app.get('/sports/leagues', (req, res) => {
  const { country } = req.query;
  res.json(country ? leagues.filter((l) => l.country === country) : leagues);
});

// ---------- iptv ----------
app.get('/iptv/channels', (req, res) => {
  const { category } = req.query;
  res.json(category ? channels.filter((c) => c.category === category) : channels);
});
app.get('/iptv/categories', (_req, res) =>
  res.json([...new Set(channels.map((c) => c.category))]),
);
app.get('/iptv/channels/:id/epg', (req, res) =>
  res.json([
    { id: 'e1', channelId: req.params.id, title: 'Live: Arsenal vs Chelsea', start: iso(0, 17), end: iso(0, 19), matchId: 'm1' },
    { id: 'e2', channelId: req.params.id, title: 'Match of the Day', start: iso(0, 22), end: iso(0, 23) },
  ]),
);
app.get('/iptv/broadcasts/:id', (_req, res) => res.json(channels.filter((c) => c.isLive)));

// ---------- affiliate ----------
app.get('/affiliate/offers/featured', (_req, res) => res.json(offers));
app.get('/affiliate/offers', (_req, res) => res.json(offers));
app.post('/affiliate/offers/:id/click', (req, res) => {
  const offer = offers.find((o) => o.id === req.params.id);
  // In a real BFF this is signed per-user with a subId for attribution.
  res.json({ url: `${offer ? offer.trackingUrl : 'https://example.com/go'}?subId=mock-user` });
});
app.post('/affiliate/impressions', (_req, res) => res.status(204).end());

// ---------- notifications ----------
let prefs = { matchReminders: true, promoOffers: false };
app.post('/notifications/devices', (_req, res) => res.status(204).end());
app.post('/notifications/reminders', (_req, res) => res.json({ id: `r-${Date.now()}` }));
app.delete('/notifications/reminders/:matchId', (_req, res) => res.status(204).end());
app.get('/notifications/preferences', (_req, res) => res.json(prefs));
app.put('/notifications/preferences', (req, res) => {
  prefs = { ...prefs, ...req.body };
  res.status(204).end();
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`ScorePlay mock BFF running on http://localhost:${PORT}`));
