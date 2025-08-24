import * as Notifications from 'expo-notifications';
import { subHours } from 'date-fns';

export async function scheduleTaskReminder(title: string, dueAt: Date) {
  const before = subHours(dueAt, 2);
  const now = new Date();
  const triggerSeconds = Math.max(2, Math.floor((before.getTime() - now.getTime()) / 1000));

  await Notifications.requestPermissionsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⏰ 2 hours left',
      body: `Don't let them take your $1 — ${title}`,
      sound: 'default'
    },
    trigger: { seconds: triggerSeconds }
  });
}
