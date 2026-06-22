import { request } from './client';
import type { ID, ReminderInput } from './types';

export type DeviceRegistration = {
  expoPushToken: string;
  platform: 'ios' | 'android';
};

/**
 * Server-side reminders + featured-offer pushes. The backend owns scheduling
 * (so reminders fire even if the app is closed) and respects per-user
 * notification preferences and marketing opt-in for promotional pushes.
 */
export const notificationsApi = {
  registerDevice(reg: DeviceRegistration) {
    return request<void>({
      url: '/notifications/devices',
      method: 'POST',
      data: reg,
    });
  },

  createMatchReminder(input: ReminderInput) {
    return request<{ id: ID }>({
      url: '/notifications/reminders',
      method: 'POST',
      data: input,
    });
  },

  deleteReminder(matchId: ID) {
    return request<void>({
      url: `/notifications/reminders/${matchId}`,
      method: 'DELETE',
    });
  },

  getPreferences() {
    return request<{ matchReminders: boolean; promoOffers: boolean }>({
      url: '/notifications/preferences',
      method: 'GET',
    });
  },

  updatePreferences(prefs: { matchReminders: boolean; promoOffers: boolean }) {
    return request<void>({
      url: '/notifications/preferences',
      method: 'PUT',
      data: prefs,
    });
  },
};
