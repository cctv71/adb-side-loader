import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistStorage } from '@/services/storage';
import { STORAGE_KEYS } from '@/constants';

export type ThemeMode = 'system' | 'light' | 'dark';

type PreferencesState = {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
};

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      themeMode: 'system',
      setThemeMode: (mode) => set({ themeMode: mode }),
    }),
    { name: STORAGE_KEYS.themeMode, storage: persistStorage },
  ),
);
