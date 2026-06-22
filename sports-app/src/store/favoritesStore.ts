import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from '@/services/storage';
import { STORAGE_KEYS } from '@/constants';
import type { Match } from '@/api/types';

const MAX_RECENT = 20;

type FavoritesState = {
  favoriteMatchIds: string[];
  favoriteTeamIds: string[];
  recentlyViewed: Match[];
  toggleMatch: (id: string) => void;
  toggleTeam: (id: string) => void;
  isFavoriteMatch: (id: string) => boolean;
  isFavoriteTeam: (id: string) => boolean;
  addRecentlyViewed: (match: Match) => void;
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favoriteMatchIds: [],
      favoriteTeamIds: [],
      recentlyViewed: [],

      toggleMatch(id) {
        set((s) => ({
          favoriteMatchIds: s.favoriteMatchIds.includes(id)
            ? s.favoriteMatchIds.filter((x) => x !== id)
            : [...s.favoriteMatchIds, id],
        }));
      },

      toggleTeam(id) {
        set((s) => ({
          favoriteTeamIds: s.favoriteTeamIds.includes(id)
            ? s.favoriteTeamIds.filter((x) => x !== id)
            : [...s.favoriteTeamIds, id],
        }));
      },

      isFavoriteMatch: (id) => get().favoriteMatchIds.includes(id),
      isFavoriteTeam: (id) => get().favoriteTeamIds.includes(id),

      addRecentlyViewed(match) {
        set((s) => ({
          recentlyViewed: [
            match,
            ...s.recentlyViewed.filter((m) => m.id !== match.id),
          ].slice(0, MAX_RECENT),
        }));
      },
    }),
    {
      name: STORAGE_KEYS.favorites,
      storage: persistStorage,
      // Only persist data, not the action functions.
      partialize: (s) => ({
        favoriteMatchIds: s.favoriteMatchIds,
        favoriteTeamIds: s.favoriteTeamIds,
        recentlyViewed: s.recentlyViewed,
      }),
    },
  ),
);
