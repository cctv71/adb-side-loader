import { create } from 'zustand';
import { storage } from '@/services/storage';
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

type Persisted = Pick<
  FavoritesState,
  'favoriteMatchIds' | 'favoriteTeamIds' | 'recentlyViewed'
>;

const initial = storage.getJSON<Persisted>(STORAGE_KEYS.favorites, {
  favoriteMatchIds: [],
  favoriteTeamIds: [],
  recentlyViewed: [],
});

function persist(state: Persisted) {
  storage.setJSON(STORAGE_KEYS.favorites, {
    favoriteMatchIds: state.favoriteMatchIds,
    favoriteTeamIds: state.favoriteTeamIds,
    recentlyViewed: state.recentlyViewed,
  });
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  ...initial,

  toggleMatch(id) {
    set((s) => {
      const exists = s.favoriteMatchIds.includes(id);
      const next = exists
        ? s.favoriteMatchIds.filter((x) => x !== id)
        : [...s.favoriteMatchIds, id];
      const updated = { ...s, favoriteMatchIds: next };
      persist(updated);
      return { favoriteMatchIds: next };
    });
  },

  toggleTeam(id) {
    set((s) => {
      const exists = s.favoriteTeamIds.includes(id);
      const next = exists
        ? s.favoriteTeamIds.filter((x) => x !== id)
        : [...s.favoriteTeamIds, id];
      persist({ ...s, favoriteTeamIds: next });
      return { favoriteTeamIds: next };
    });
  },

  isFavoriteMatch: (id) => get().favoriteMatchIds.includes(id),
  isFavoriteTeam: (id) => get().favoriteTeamIds.includes(id),

  addRecentlyViewed(match) {
    set((s) => {
      const deduped = [match, ...s.recentlyViewed.filter((m) => m.id !== match.id)];
      const next = deduped.slice(0, MAX_RECENT);
      persist({ ...s, recentlyViewed: next });
      return { recentlyViewed: next };
    });
  },
}));
