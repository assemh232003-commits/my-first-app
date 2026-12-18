import React from 'react';
import { Pressable, Switch, Text, View, StyleSheet } from 'react-native';
import { colors, fonts, ROW } from './theme';
import { DAY_SHORT, WEEK_ORDER, repeatText, timeParts } from './alarms';

export function TimeText({ hour, minute, size = 44, color = colors.text }) {
  const p = timeParts(hour, minute);
  return (
    <View style={{ flexDirection: ROW, alignItems: 'flex-end', gap: 6 }}>
      <Text
        style={{
          fontFamily: fonts.bold,
          fontSize: size,
          lineHeight: size * 1.5,
          color,
          writingDirection: 'ltr',
          includeFontPadding: false,
        }}
      >
        {p.time}
      </Text>
      <Text
        style={{
          fontFamily: fonts.semi,
          fontSize: size * 0.36,
          lineHeight: size * 0.9,
          color: colors.muted,
          includeFontPadding: false,
        }}
      >
        {p.suffix}
      </Text>
    </View>
  );
}

export function AlarmRow({ alarm, onToggle, onEdit }) {
  const off = !alarm.enabled;
  return (
    <Pressable
      onPress={() => onEdit(alarm)}
      accessibilityRole="button"
      accessibilityLabel={`تعديل المنبه ${alarm.label || ''}`}
      style={({ pressed }) => [s.row, pressed && { opacity: 0.85 }]}
    >
      <View style={{ flex: 1, opacity: off ? 0.5 : 1 }}>
        <TimeText hour={alarm.hour} minute={alarm.minute} size={38} />
        <Text style={s.meta} numberOfLines={1}>
          {alarm.label ? `${alarm.label} · ` : ''}
          {repeatText(alarm.days)}
        </Text>
      </View>
      <Switch
        value={alarm.enabled}
        onValueChange={() => onToggle(alarm)}
        trackColor={{ false: colors.sunDim, true: colors.sun }}
        thumbColor={alarm.enabled ? colors.onSun : colors.muted}
        accessibilityLabel="تفعيل المنبه"
      />
    </Pressable>
  );
}

export function DayChips({ days, onChange }) {
  const toggle = (d) =>
    onChange(days.includes(d) ? days.filter((x) => x !== d) : [...days, d]);
  return (
    <View style={{ flexDirection: ROW, gap: 6 }}>
      {WEEK_ORDER.map((d) => {
        const on = days.includes(d);
        return (
          <Pressable
            key={d}
            onPress={() => toggle(d)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={[s.chip, on && s.chipOn]}
          >
            <Text style={[s.chipText, on && s.chipTextOn]} numberOfLines={1}>
              {DAY_SHORT[d]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: ROW,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 22,
    paddingVertical: 8,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  meta: { fontFamily: fonts.regular, fontSize: 14, color: colors.soft, marginTop: -4, marginBottom: 6 },
  chip: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipOn: { backgroundColor: colors.sun, borderColor: colors.sun },
  chipText: { fontFamily: fonts.semi, fontSize: 12, color: colors.soft },
  chipTextOn: { color: colors.onSun },
});
