import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from './theme';
import { countdownText, nextOccurrence } from './alarms';
import { AlarmRow, TimeText } from './ui';

function Hero({ alarms, now }) {
  const upcoming = alarms
    .filter((a) => a.enabled)
    .map((a) => ({ a, at: nextOccurrence(a, now) }))
    .filter((x) => x.at)
    .sort((x, y) => x.at - y.at)[0];
  const sun = upcoming ? colors.sun : colors.sunDim;

  return (
    <View style={s.hero}>
      <View style={[s.disc, { width: 420, height: 420, borderRadius: 210, bottom: -290, opacity: 0.1, backgroundColor: sun }]} />
      <View style={[s.disc, { width: 330, height: 330, borderRadius: 165, bottom: -220, opacity: 0.2, backgroundColor: sun }]} />
      <View style={[s.disc, { width: 260, height: 260, borderRadius: 130, bottom: -160, backgroundColor: sun }]} />
      {upcoming ? (
        <>
          <Text style={s.heroLabel}>{upcoming.a.label || 'المنبه القادم'}</Text>
          <TimeText hour={upcoming.a.hour} minute={upcoming.a.minute} size={64} />
          <Text style={s.heroCount}>{countdownText(upcoming.at, now)}</Text>
        </>
      ) : (
        <>
          <Text style={s.heroLabel}>المنبه القادم</Text>
          <Text style={s.heroEmpty}>لا يوجد منبه مفعّل</Text>
        </>
      )}
    </View>
  );
}

export default function HomeScreen({ alarms, now, onToggle, onEdit, onAdd }) {
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.title} accessibilityRole="header">المنبه</Text>
        <Hero alarms={alarms} now={now} />
        {alarms.length === 0 ? (
          <Text style={s.empty}>لا توجد منبهات بعد. اضغط «منبه جديد» لتضبط أول منبه.</Text>
        ) : (
          alarms.map((a) => <AlarmRow key={a.id} alarm={a} onToggle={onToggle} onEdit={onEdit} />)
        )}
      </ScrollView>
      <View style={s.fabWrap} pointerEvents="box-none">
        <Pressable onPress={onAdd} accessibilityRole="button" style={({ pressed }) => [s.fab, pressed && { opacity: 0.9 }]}>
          <Text style={s.fabText}>+  منبه جديد</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  content: { padding: 20, paddingBottom: 120 },
  title: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 46, color: colors.text, marginBottom: 12 },
  hero: {
    height: 300,
    borderRadius: 30,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    alignItems: 'center',
    paddingTop: 22,
    marginBottom: 24,
  },
  disc: { position: 'absolute', alignSelf: 'center' },
  heroLabel: { fontFamily: fonts.semi, fontSize: 15, color: colors.soft },
  heroCount: { fontFamily: fonts.semi, fontSize: 16, color: colors.text, marginTop: -2 },
  heroEmpty: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 44, color: colors.text, marginTop: 14 },
  empty: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 26, color: colors.soft, textAlign: 'center', marginTop: 12 },
  fabWrap: { position: 'absolute', bottom: 24, left: 0, right: 0, alignItems: 'center' },
  fab: {
    minHeight: 56,
    paddingHorizontal: 32,
    borderRadius: 28,
    backgroundColor: colors.sun,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  fabText: { fontFamily: fonts.bold, fontSize: 17, color: colors.onSun },
});
