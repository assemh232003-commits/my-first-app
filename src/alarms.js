import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const KEY = 'alarms.v1';
export const CHANNEL_ID = 'alarms';

// ترتيب الأيام من السبت (JS: 0 = الأحد ... 6 = السبت)
export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];
export const DAY_SHORT = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

/* ---------- التخزين ---------- */

export async function loadAlarms() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    const now = Date.now();
    // المنبه لمرة واحدة اللي وقته عدّى يتقفل
    return list.map((a) =>
      a.days.length === 0 && a.enabled && a.firesAt && new Date(a.firesAt).getTime() <= now
        ? { ...a, enabled: false, notifIds: [] }
        : a
    );
  } catch {
    return [];
  }
}

export async function saveAlarms(list) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
}

export function newAlarm() {
  return {
    id: String(Date.now()),
    hour: 7,
    minute: 0,
    label: '',
    days: [],
    enabled: true,
    notifIds: [],
    firesAt: null,
  };
}

export const sortAlarms = (list) =>
  [...list].sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));

/* ---------- الوقت ---------- */

export function timeParts(hour, minute) {
  const h = hour % 12 || 12;
  return { time: `${h}:${String(minute).padStart(2, '0')}`, suffix: hour < 12 ? 'ص' : 'م' };
}

export function formatClock(hour, minute) {
  const p = timeParts(hour, minute);
  return `${p.time} ${p.suffix}`;
}

export function nextOccurrence(a, now = new Date()) {
  const days = a.days.length ? a.days : [0, 1, 2, 3, 4, 5, 6];
  for (let i = 0; i < 8; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    d.setHours(a.hour, a.minute, 0, 0);
    if (d > now && days.includes(d.getDay())) return d;
  }
  return null;
}

function unit(n, one, two, few, many) {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${n} ${few}`;
  return `${n} ${many}`;
}

export function countdownText(date, now = new Date()) {
  const mins = Math.max(1, Math.ceil((date - now) / 60000));
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  const parts = [];
  if (d) parts.push(unit(d, 'يوم', 'يومين', 'أيام', 'يوم'));
  if (h) parts.push(unit(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة'));
  if (m && !d) parts.push(unit(m, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة'));
  return `يرن بعد ${parts.join(' و')}`;
}

export function repeatText(days) {
  if (days.length === 0) return 'مرة واحدة';
  if (days.length === 7) return 'كل يوم';
  return WEEK_ORDER.filter((d) => days.includes(d)).map((d) => DAY_SHORT[d]).join('، ');
}

/* ---------- الإشعارات (هي اللي بترن المنبه) ---------- */

export async function setupNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'المنبهات',
      importance: Notifications.AndroidImportance.MAX,
      sound: 'default',
      vibrationPattern: [0, 600, 300, 600, 300, 600],
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      bypassDnd: true,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export async function cancelAlarm(alarm) {
  for (const id of alarm.notifIds || []) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch {}
  }
}

export async function scheduleAlarm(alarm) {
  await cancelAlarm(alarm);
  if (!alarm.enabled) return { notifIds: [], firesAt: null };

  const content = {
    title: alarm.label || 'المنبه',
    body: formatClock(alarm.hour, alarm.minute),
    sound: true,
    priority: Notifications.AndroidNotificationPriority.MAX,
    data: { alarmId: alarm.id },
  };
  const T = Notifications.SchedulableTriggerInputTypes;
  const notifIds = [];
  let firesAt = null;

  if (alarm.days.length === 0) {
    const date = nextOccurrence(alarm);
    firesAt = date.toISOString();
    notifIds.push(
      await Notifications.scheduleNotificationAsync({
        content,
        trigger: { type: T.DATE, date, channelId: CHANNEL_ID },
      })
    );
  } else {
    for (const d of alarm.days) {
      notifIds.push(
        await Notifications.scheduleNotificationAsync({
          content,
          trigger: {
            type: T.WEEKLY,
            weekday: d + 1, // expo: 1 = الأحد
            hour: alarm.hour,
            minute: alarm.minute,
            channelId: CHANNEL_ID,
          },
        })
      );
    }
  }
  return { notifIds, firesAt };
}
