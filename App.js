import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Linking, StatusBar, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import {
  useFonts,
  Cairo_400Regular,
  Cairo_600SemiBold,
  Cairo_800ExtraBold,
} from '@expo-google-fonts/cairo';

import { colors } from './src/theme';
import {
  cancelAlarm,
  loadAlarms,
  newAlarm,
  saveAlarms,
  scheduleAlarm,
  setupNotifications,
  sortAlarms,
} from './src/alarms';
import HomeScreen from './src/HomeScreen';
import EditScreen from './src/EditScreen';

export default function App() {
  const [fontsLoaded] = useFonts({ Cairo_400Regular, Cairo_600SemiBold, Cairo_800ExtraBold });
  const [alarms, setAlarms] = useState([]);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(null); // { alarm, isNew }
  const [now, setNow] = useState(new Date());
  const allowed = useRef(true);

  // تحميل المنبهات + إذن الإشعارات
  useEffect(() => {
    (async () => {
      allowed.current = await setupNotifications();
      setAlarms(sortAlarms(await loadAlarms()));
      setReady(true);
      if (!allowed.current) askForSettings();
    })();
  }, []);

  // حفظ تلقائي
  useEffect(() => {
    if (ready) saveAlarms(alarms);
  }, [alarms, ready]);

  // تحديث العدّاد كل نصف دقيقة
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  // المنبه لمرة واحدة يتقفل بعد ما يرن
  useEffect(() => {
    const markFired = (n) => {
      const id = n?.request?.content?.data?.alarmId;
      if (!id) return;
      setAlarms((prev) =>
        prev.map((a) => (a.id === id && a.days.length === 0 ? { ...a, enabled: false, notifIds: [] } : a))
      );
    };
    const a = Notifications.addNotificationReceivedListener(markFired);
    const b = Notifications.addNotificationResponseReceivedListener((r) => markFired(r.notification));
    return () => {
      a.remove();
      b.remove();
    };
  }, []);

  const askForSettings = () =>
    Alert.alert('الإشعارات متوقفة', 'المنبه يحتاج إذن الإشعارات ليرن في وقته. فعّله من إعدادات الجهاز.', [
      { text: 'لاحقاً', style: 'cancel' },
      { text: 'فتح الإعدادات', onPress: () => Linking.openSettings() },
    ]);

  const upsert = useCallback(async (alarm) => {
    const { notifIds, firesAt } = await scheduleAlarm(alarm);
    const saved = { ...alarm, notifIds, firesAt };
    setAlarms((prev) => sortAlarms([...prev.filter((a) => a.id !== saved.id), saved]));
  }, []);

  const handleSave = async (alarm) => {
    if (!allowed.current) {
      allowed.current = await setupNotifications();
      if (!allowed.current) askForSettings();
    }
    await upsert(alarm);
    setEditing(null);
  };

  const handleToggle = (alarm) => upsert({ ...alarm, enabled: !alarm.enabled });

  const handleDelete = () => {
    const alarm = editing.alarm;
    Alert.alert('حذف المنبه؟', 'لن يرن هذا المنبه بعد الآن.', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          await cancelAlarm(alarm);
          setAlarms((prev) => prev.filter((a) => a.id !== alarm.id));
          setEditing(null);
        },
      },
    ]);
  };

  if (!fontsLoaded || !ready) return <View style={{ flex: 1, backgroundColor: colors.night }} />;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.night} />
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.night }}>
        {editing ? (
          <EditScreen
            key={editing.alarm.id}
            initial={editing.alarm}
            isNew={editing.isNew}
            onSave={handleSave}
            onCancel={() => setEditing(null)}
            onDelete={handleDelete}
          />
        ) : (
          <HomeScreen
            alarms={alarms}
            now={now}
            onToggle={handleToggle}
            onEdit={(a) => setEditing({ alarm: a, isNew: false })}
            onAdd={() => setEditing({ alarm: newAlarm(), isNew: true })}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
