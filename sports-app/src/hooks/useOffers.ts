import { useQuery } from '@tanstack/react-query';
import { affiliateApi } from '@/api/affiliateApi';
import { env } from '@/config/env';

export function useFeaturedOffers() {
  return useQuery({
    queryKey: ['offers', 'featured'],
    queryFn: () => affiliateApi.getFeaturedOffers(),
    staleTime: env.staleTimes.offers,
  });
}

export function useMatchOffers(matchId: string) {
  return useQuery({
    queryKey: ['offers', 'match', matchId],
    queryFn: () => affiliateApi.getOffersForMatch(matchId),
    staleTime: env.staleTimes.offers,
  });
}
