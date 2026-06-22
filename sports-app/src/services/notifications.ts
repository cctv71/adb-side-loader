import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { notificationsApi } from '@/api/notificationsApi';
import type { ReminderInput } from '@/api/types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Registers the device for push and mirrors reminders to the backend so they
 * fire even when the app is closed. Also schedules a local fallback reminder.
 */
export const notificationService = {
  async registerForPush(): Promise<string | null> {
    const { status: existing } = await Notifications.getPermissionsAsync();
    let status = existing;
    if (existing !== 'granted') {
      ({ status } = await Notifications.requestPermissionsAsync());
    }
    if (status !== 'granted') return null;

    const token = (await Notifications.getExpoPushTokenAsync()).data;
    await notificationsApi.registerDevice({
      expoPushToken: token,
      platform: Platform.OS === 'ios' ? 'ios' : 'android',
    });
    return token;
  },

  async scheduleMatchReminder(input: ReminderInput, minutesBefore = 15) {
    // Authoritative server reminder.
    await notificationsApi.createMatchReminder(input);

    // Local fallback (works offline; harmless duplicate-guarded by id).
    const fireAt = new Date(input.kickoff).getTime() - minutesBefore * 60_000;
    if (fireAt > Date.now()) {
      await Notifications.scheduleNotificationAsync({
        identifier: `match-${input.matchId}`,
        content: {
          title: 'Kickoff soon ⚽',
          body: `${input.title} starts in ${minutesBefore} min`,
        },
        trigger: { date: new Date(fireAt) },
      });
    }
  },

  async cancelMatchReminder(matchId: string) {
    await Notifications.cancelScheduledNotificationAsync(`match-${matchId}`);
    await notificationsApi.deleteReminder(matchId);
  },
};
