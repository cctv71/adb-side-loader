import { request } from './client';
import type {
  FixtureFilters,
  League,
  Match,
  OddsWidget,
  Paginated,
} from './types';

/**
 * Sports schedules / live scores / leagues.
 * Hits OUR backend, which fans out to the underlying sports data provider and
 * normalizes the response. Frontend never sees provider keys.
 */
export const sportsApi = {
  getFixtures(filters: FixtureFilters = {}) {
    return request<Paginated<Match>>({
      url: '/sports/fixtures',
      method: 'GET',
      params: filters,
    });
  },

  getLiveScores() {
    return request<Match[]>({
      url: '/sports/fixtures/live',
      method: 'GET',
    });
  },

  getMatch(id: string) {
    return request<Match>({ url: `/sports/fixtures/${id}`, method: 'GET' });
  },

  getLeagues(country?: string) {
    return request<League[]>({
      url: '/sports/leagues',
      method: 'GET',
      params: { country },
    });
  },

  /** Odds shown as a promotional widget; tied to an affiliate offer id. */
  getMatchOdds(matchId: string) {
    return request<OddsWidget[]>({
      url: `/sports/fixtures/${matchId}/odds`,
      method: 'GET',
    });
  },
};
