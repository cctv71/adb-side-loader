import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

/**
 * Two-tier storage:
 *  - SecureStore (Keychain / Keystore) for tokens & anything sensitive.
 *  - AsyncStorage for non-sensitive local cache (favorites, prefs, recents),
 *    consumed via Zustand's persist middleware.
 *
 * AsyncStorage is used (instead of MMKV) so the app runs in plain Expo Go with
 * no custom native build. Never store auth tokens here — it is not encrypted.
 */
export const storage = {
  // --- secure (tokens, sensitive) ---
  async getSecure(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  async setSecure(key: string, value: string): Promise<void> {
    await SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },
  async deleteSecure(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(key);
  },
};

/** Async JSON storage adapter for Zustand persist (non-sensitive caches). */
export const persistStorage = createJSONStorage(() => AsyncStorage);
