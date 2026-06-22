import { request } from './client';
import type { Channel, EpgEntry } from './types';

/**
 * IPTV-style channel + EPG listings. Returns metadata only (names, categories,
 * schedules). Streaming entitlements/links, where offered, are resolved by the
 * backend and only for legally permitted regions and licensed content.
 */
export const iptvApi = {
  getChannels(category?: string) {
    return request<Channel[]>({
      url: '/iptv/channels',
      method: 'GET',
      params: { category },
    });
  },

  getCategories() {
    return request<string[]>({ url: '/iptv/categories', method: 'GET' });
  },

  /** EPG (Electronic Program Guide) window for a channel. */
  getEpg(channelId: string, from: string, to: string) {
    return request<EpgEntry[]>({
      url: `/iptv/channels/${channelId}/epg`,
      method: 'GET',
      params: { from, to },
    });
  },

  /** Broadcast schedule for a specific match (which channels carry it). */
  getMatchBroadcasts(matchId: string) {
    return request<Channel[]>({
      url: `/iptv/broadcasts/${matchId}`,
      method: 'GET',
    });
  },
};
