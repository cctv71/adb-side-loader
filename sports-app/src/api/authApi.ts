import { request } from './client';

export type AuthSession = {
  token: string;
  refreshToken: string;
  user: UserProfile;
};

export type UserProfile = {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  region: string;
  ageVerified: boolean;
};

export const authApi = {
  login(email: string, password: string) {
    return request<AuthSession>({
      url: '/auth/login',
      method: 'POST',
      data: { email, password },
    });
  },

  register(email: string, password: string, displayName: string) {
    return request<AuthSession>({
      url: '/auth/register',
      method: 'POST',
      data: { email, password, displayName },
    });
  },

  me() {
    return request<UserProfile>({ url: '/auth/me', method: 'GET' });
  },

  logout() {
    return request<void>({ url: '/auth/logout', method: 'POST' });
  },
};
