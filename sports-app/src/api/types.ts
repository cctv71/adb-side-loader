/** Shared domain models. Mapped from backend DTOs in each api module. */

export type ID = string;

export type Team = {
  id: ID;
  name: string;
  shortName: string;
  logoUrl?: string;
};

export type League = {
  id: ID;
  name: string;
  country: string;
  logoUrl?: string;
};

export type MatchStatus = 'scheduled' | 'live' | 'finished' | 'postponed';

export type Match = {
  id: ID;
  league: League;
  home: Team;
  away: Team;
  kickoff: string; // ISO 8601
  status: MatchStatus;
  minute?: number;
  score?: { home: number; away: number };
  venue?: string;
  broadcasters?: string[];
};

export type OddsOutcome = { label: string; price: number };

export type OddsWidget = {
  matchId: ID;
  operator: string;
  market: string; // e.g. "Match Result"
  outcomes: OddsOutcome[];
  affiliateOfferId?: ID;
};

export type Channel = {
  id: ID;
  name: string;
  logoUrl?: string;
  category: string;
  isLive: boolean;
};

export type EpgEntry = {
  id: ID;
  channelId: ID;
  title: string;
  start: string;
  end: string;
  matchId?: ID;
};

export type AffiliateOffer = {
  id: ID;
  operator: string;
  title: string;
  subtitle: string;
  bonus: string; // "Bet $5, Get $150"
  imageUrl?: string;
  ctaLabel: string;
  trackingUrl: string; // resolved server-side per-user
  terms: string;
  regions: string[]; // allowed region codes
};

export type ReminderInput = {
  matchId: ID;
  kickoff: string;
  title: string;
};

/** Generic paginated envelope returned by the backend. */
export type Paginated<T> = {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
};

export type FixtureFilters = {
  date?: string; // YYYY-MM-DD
  leagueId?: ID;
  country?: string;
  status?: MatchStatus;
  query?: string;
  page?: number;
};
