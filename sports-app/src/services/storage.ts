import * as SecureStore from 'expo-secure-store';
import { MMKV } from 'react-native-mmkv';

/**
 * Two-tier storage:
 *  - SecureStore (Keychain / Keystore) for tokens & anything sensitive.
 *  - MMKV for fast, non-sensitive local cache (favorites, prefs, recently viewed).
 *
 * Never store auth tokens in MMKV/AsyncStorage — they are not encrypted at rest.
 */
const kv = new MMKV({ id: 'scoreplay.cache' });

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

  // --- fast local cache (non-sensitive) ---
  getJSON<T>(key: string, fallback: T): T {
    const raw = kv.getString(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },
  setJSON<T>(key: string, value: T): void {
    kv.set(key, JSON.stringify(value));
  },
  getString(key: string): string | undefined {
    return kv.getString(key);
  },
  setString(key: string, value: string): void {
    kv.set(key, value);
  },
};
