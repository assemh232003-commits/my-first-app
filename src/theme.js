import { I18nManager } from 'react-native';

export const colors = {
  night: '#0F1B2D',
  surface: '#16263D',
  line: '#243651',
  text: '#F3EEE4',
  soft: '#C5D0E0',
  muted: '#8FA0B8',
  sun: '#F5B83D',
  sunDim: '#2A3C57',
  onSun: '#2A1A00',
  danger: '#FF8A80',
};

export const fonts = {
  regular: 'Cairo_400Regular',
  semi: 'Cairo_600SemiBold',
  bold: 'Cairo_800ExtraBold',
};

// أول عنصر دايماً على اليمين (عربي) سواء الجهاز RTL أو لا
export const ROW = I18nManager.isRTL ? 'row' : 'row-reverse';
