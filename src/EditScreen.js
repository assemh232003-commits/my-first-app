import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors, fonts, ROW } from './theme';
import { DayChips, TimeText } from './ui';

export default function EditScreen({ initial, isNew, onSave, onCancel, onDelete }) {
  const [hour, setHour] = useState(initial.hour);
  const [minute, setMinute] = useState(initial.minute);
  const [label, setLabel] = useState(initial.label);
  const [days, setDays] = useState(initial.days);
  const [showPicker, setShowPicker] = useState(false);

  const date = new Date();
  date.setHours(hour, minute, 0, 0);

  const onPick = (event, picked) => {
    if (Platform.OS === 'android') setShowPicker(false);
    if (event.type === 'dismissed' || !picked) return;
    setHour(picked.getHours());
    setMinute(picked.getMinutes());
  };

  const save = () => onSave({ ...initial, hour, minute, label: label.trim(), days, enabled: true });

  return (
    <View style={{ flex: 1 }}>
      <View style={s.bar}>
        <Pressable onPress={onCancel} accessibilityRole="button" style={s.barBtn}>
          <Text style={s.barCancel}>إلغاء</Text>
        </Pressable>
        <Text style={s.barTitle} accessibilityRole="header">{isNew ? 'منبه جديد' : 'تعديل المنبه'}</Text>
        <Pressable onPress={save} accessibilityRole="button" style={s.barBtn}>
          <Text style={s.barSave}>حفظ</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
        <View style={s.timeCard}>
          {Platform.OS === 'ios' ? (
            <DateTimePicker
              mode="time"
              display="spinner"
              value={date}
              onChange={onPick}
              themeVariant="dark"
              textColor={colors.text}
              locale="ar"
            />
          ) : (
            <Pressable onPress={() => setShowPicker(true)} accessibilityRole="button" accessibilityLabel="تغيير الوقت" style={{ alignItems: 'center' }}>
              <TimeText hour={hour} minute={minute} size={76} />
              <Text style={s.hint}>اضغط لتغيير الوقت</Text>
            </Pressable>
          )}
          {Platform.OS === 'android' && showPicker && (
            <DateTimePicker mode="time" value={date} is24Hour={false} onChange={onPick} />
          )}
        </View>

        <Text style={s.fieldLabel}>الاسم</Text>
        <TextInput
          value={label}
          onChangeText={setLabel}
          placeholder="مثلاً: الشغل، الصلاة، الجيم"
          placeholderTextColor={colors.muted}
          style={s.input}
          maxLength={40}
        />

        <Text style={s.fieldLabel}>التكرار</Text>
        <DayChips days={days} onChange={setDays} />
        <Text style={s.hint2}>
          {days.length === 0 ? 'من غير أيام محددة يرن مرة واحدة فقط.' : 'يرن في الأيام المحددة كل أسبوع.'}
        </Text>

        {!isNew && (
          <Pressable onPress={onDelete} accessibilityRole="button" style={s.delete}>
            <Text style={s.deleteText}>حذف المنبه</Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  bar: {
    flexDirection: ROW,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  barBtn: { minHeight: 52, minWidth: 72, alignItems: 'center', justifyContent: 'center' },
  barTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  barCancel: { fontFamily: fonts.semi, fontSize: 16, color: colors.soft },
  barSave: { fontFamily: fonts.bold, fontSize: 16, color: colors.sun },
  timeCard: { backgroundColor: colors.surface, borderRadius: 28, paddingVertical: 20, alignItems: 'center', marginBottom: 24 },
  hint: { fontFamily: fonts.regular, fontSize: 14, color: colors.soft, marginTop: -8 },
  fieldLabel: { fontFamily: fonts.semi, fontSize: 15, color: colors.soft, marginBottom: 8, marginTop: 8 },
  input: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    marginBottom: 16,
  },
  hint2: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted, marginTop: 10 },
  delete: { minHeight: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 36, borderWidth: 1, borderColor: colors.line },
  deleteText: { fontFamily: fonts.semi, fontSize: 16, color: colors.danger },
});
