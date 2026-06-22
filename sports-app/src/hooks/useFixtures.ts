import { useQuery } from '@tanstack/react-query';
import { sportsApi } from '@/api/sportsApi';
import { env } from '@/config/env';
import type { FixtureFilters } from '@/api/types';

export const fixtureKeys = {
  all: ['fixtures'] as const,
  list: (f: FixtureFilters) => ['fixtures', 'list', f] as const,
  live: ['fixtures', 'live'] as const,
  detail: (id: string) => ['fixtures', 'detail', id] as const,
  odds: (id: string) => ['fixtures', 'odds', id] as const,
  leagues: (country?: string) => ['leagues', country ?? 'all'] as const,
};

export function useFixtures(filters: FixtureFilters) {
  return useQuery({
    queryKey: fixtureKeys.list(filters),
    queryFn: () => sportsApi.getFixtures(filters),
    staleTime: env.staleTimes.fixtures,
  });
}

export function useLiveScores() {
  return useQuery({
    queryKey: fixtureKeys.live,
    queryFn: () => sportsApi.getLiveScores(),
    staleTime: env.staleTimes.fixtures,
    refetchInterval: 30_000, // poll while screen is focused
  });
}

export function useMatch(id: string) {
  return useQuery({
    queryKey: fixtureKeys.detail(id),
    queryFn: () => sportsApi.getMatch(id),
    staleTime: env.staleTimes.fixtures,
  });
}

export function useMatchOdds(id: string) {
  return useQuery({
    queryKey: fixtureKeys.odds(id),
    queryFn: () => sportsApi.getMatchOdds(id),
    staleTime: env.staleTimes.fixtures,
  });
}

export function useLeagues(country?: string) {
  return useQuery({
    queryKey: fixtureKeys.leagues(country),
    queryFn: () => sportsApi.getLeagues(country),
    staleTime: env.staleTimes.leagues,
  });
}
