import { create } from 'zustand';
import { storage } from '@/services/storage';
import { STORAGE_KEYS } from '@/constants';

export type ThemeMode = 'system' | 'light' | 'dark';

type PreferencesState = {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
};

export const usePreferencesStore = create<PreferencesState>((set) => ({
  themeMode: (storage.getString(STORAGE_KEYS.themeMode) as ThemeMode) ?? 'system',
  setThemeMode(mode) {
    storage.setString(STORAGE_KEYS.themeMode, mode);
    set({ themeMode: mode });
  },
}));
