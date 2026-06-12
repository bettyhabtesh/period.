import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) return null;

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'ZemZem',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const token = await Notifications.getExpoPushTokenAsync();
  return token.data;
}

export async function schedulePeriodReminder(daysUntil: number): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (daysUntil <= 3 && daysUntil > 0) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🌙 The Red Moon Approaches',
        body: `Your period is coming in ${daysUntil} day${daysUntil > 1 ? 's' : ''}. Prepare your kingdom.`,
        sound: true,
      },
      trigger: { seconds: 60 * 60 * 8 },
    });
  }
}

export async function scheduleOvulationReminder(ovulationDate: string): Promise<void> {
  const today = new Date();
  const ovulation = new Date(ovulationDate);
  const daysUntil = Math.ceil((ovulation.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (daysUntil === 0) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '👑 Queen of Fertility Day',
        body: 'Today is your ovulation day. Crown yourself, queen.',
        sound: true,
      },
      trigger: { seconds: 60 * 60 * 2 },
    });
  }
}

export async function scheduleHydrationReminder(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '💧 Hydration Quest',
      body: 'Your character is thirsty. Drink some water!',
    },
    trigger: { hour: 10, minute: 0, repeats: true },
  });
}

export async function scheduleStreakReminder(streak: number): Promise<void> {
  if (streak >= 3) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `🔥 ${streak}-Day Streak!`,
        body: "Don't break your streak — check in today!",
      },
      trigger: { hour: 20, minute: 0, repeats: true },
    });
  }
}

export async function notifyAchievement(title: string, body: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: { title: `🏆 ${title}`, body, sound: true },
    trigger: null,
  });
}
