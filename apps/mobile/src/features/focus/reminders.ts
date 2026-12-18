import { Platform } from 'react-native';
import { occurrences, type Plan } from './planner';
import type { Session } from './engine';

export async function sessionNotice(session: Session) {
  if (Platform.OS === 'web') return;
  const Notifications = await import('expo-notifications');
  const id = `focus:${session.uid}:session:${session.id}`;
  await Notifications.cancelScheduledNotificationAsync(id);
  if (!['focusing', 'break'].includes(session.phase)) return;
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title: session.phase === 'break' ? 'Break complete' : 'Focus time complete', body: session.config.goal,
      data: { focusOwner: session.uid, focusSession: session.id } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(session.anchor.wall + session.remaining), channelId: 'citians-focus' },
  });
}

// Import only after a student explicitly requests a reminder.
export async function scheduleReminder(uid: string, plan: Plan) {
  if (Platform.OS === 'web') throw Error('Phone reminders require an installed Citians app.');
  const Notifications = await import('expo-notifications');
  const permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) throw Error('Notifications are off. Your plan is saved without reminders.');
  await Notifications.setNotificationChannelAsync('citians-focus', { name: 'Focus reminders', importance: Notifications.AndroidImportance.DEFAULT });
  await cancelPlan(uid, plan.id);
  for (const occurrence of occurrences(plan, Date.now(), 30)) {
    await Notifications.scheduleNotificationAsync({
      identifier: `focus:${uid}:${occurrence.id}`,
      content: { title: 'Time for a little focus', body: plan.goal,
        data: { focusOwner: uid, focusPlan: plan.id, url: 'campusflow://focus' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(occurrence.start), channelId: 'citians-focus' },
    });
  }
}
export async function cancelPlan(uid: string, planId?: string) {
  if (Platform.OS === 'web') return;
  const Notifications = await import('expo-notifications');
  for (const item of await Notifications.getAllScheduledNotificationsAsync()) {
    if (item.content.data?.focusOwner === uid && (!planId || item.content.data.focusPlan === planId)) {
      await Notifications.cancelScheduledNotificationAsync(item.identifier);
    }
  }
}
