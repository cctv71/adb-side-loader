import { create } from 'zustand';
import { authApi, type UserProfile } from '@/api/authApi';
import { storage } from '@/services/storage';
import { STORAGE_KEYS } from '@/constants';

type AuthState = {
  user: UserProfile | null;
  status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated';
  error: string | null;
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: 'idle',
  error: null,

  // Called on app start: restore session from secure token if present.
  async bootstrap() {
    set({ status: 'loading' });
    const token = await storage.getSecure(STORAGE_KEYS.authToken);
    if (!token) return set({ status: 'unauthenticated' });
    try {
      const user = await authApi.me();
      set({ user, status: 'authenticated' });
    } catch {
      set({ status: 'unauthenticated' });
    }
  },

  async login(email, password) {
    set({ status: 'loading', error: null });
    try {
      const session = await authApi.login(email, password);
      await storage.setSecure(STORAGE_KEYS.authToken, session.token);
      await storage.setSecure(STORAGE_KEYS.refreshToken, session.refreshToken);
      set({ user: session.user, status: 'authenticated' });
    } catch (e) {
      set({ status: 'unauthenticated', error: (e as Error).message });
      throw e;
    }
  },

  async register(email, password, name) {
    set({ status: 'loading', error: null });
    try {
      const session = await authApi.register(email, password, name);
      await storage.setSecure(STORAGE_KEYS.authToken, session.token);
      await storage.setSecure(STORAGE_KEYS.refreshToken, session.refreshToken);
      set({ user: session.user, status: 'authenticated' });
    } catch (e) {
      set({ status: 'unauthenticated', error: (e as Error).message });
      throw e;
    }
  },

  async logout() {
    await authApi.logout().catch(() => {});
    await storage.deleteSecure(STORAGE_KEYS.authToken);
    await storage.deleteSecure(STORAGE_KEYS.refreshToken);
    set({ user: null, status: 'unauthenticated' });
  },
}));
