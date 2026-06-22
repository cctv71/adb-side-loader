import { useQuery } from '@tanstack/react-query';
import { iptvApi } from '@/api/iptvApi';
import { env } from '@/config/env';

export function useChannels(category?: string) {
  return useQuery({
    queryKey: ['channels', category ?? 'all'],
    queryFn: () => iptvApi.getChannels(category),
    staleTime: env.staleTimes.channels,
  });
}

export function useChannelCategories() {
  return useQuery({
    queryKey: ['channels', 'categories'],
    queryFn: () => iptvApi.getCategories(),
    staleTime: env.staleTimes.channels,
  });
}

export function useEpg(channelId: string, from: string, to: string) {
  return useQuery({
    queryKey: ['epg', channelId, from, to],
    queryFn: () => iptvApi.getEpg(channelId, from, to),
    staleTime: env.staleTimes.channels,
    enabled: !!channelId,
  });
}
