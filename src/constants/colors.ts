import type { ColorSchemeName } from 'react-native';

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  primaryText: string;
  danger: string;
  warning: string;
  success: string;
  traitTrack: string;
  traitFill: string;
  bannerOffline: string;
  bannerError: string;
};

const light: ThemeColors = {
  background: '#F4F6F8',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  text: '#1A1D21',
  textSecondary: '#5C6570',
  border: '#E2E6EA',
  primary: '#2F6FED',
  primaryText: '#FFFFFF',
  danger: '#C62828',
  warning: '#E65100',
  success: '#2E7D32',
  traitTrack: '#E8EDF2',
  traitFill: '#2F6FED',
  bannerOffline: '#FFF8E1',
  bannerError: '#FFEBEE',
};

const dark: ThemeColors = {
  background: '#0F1114',
  surface: '#1A1D23',
  surfaceElevated: '#242932',
  text: '#F2F4F7',
  textSecondary: '#A0A8B3',
  border: '#2E3440',
  primary: '#5B8DEF',
  primaryText: '#0F1114',
  danger: '#EF5350',
  warning: '#FFB74D',
  success: '#66BB6A',
  traitTrack: '#2E3440',
  traitFill: '#5B8DEF',
  bannerOffline: '#3E2723',
  bannerError: '#4A148C',
};

export function getThemeColors(scheme: ColorSchemeName | null | undefined): ThemeColors {
  return scheme === 'dark' ? dark : light;
}