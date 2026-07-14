// ===== Theme System Type Definitions =====

export interface ThemeColors {
  primary: string;
  primaryDark: string;
  primaryLight: string;
  secondary: string;
  secondaryLight: string;
  love: string;
  calm: string;
  warm: string;
  bg: string;
  bgSecondary: string;
  card: string;
  border: string;
  divider: string;
  textPrimary: string;
  textSecondary: string;
  textLight: string;
  textWhite: string;
  success: string;
  warning: string;
  error: string;
  tabBarBg: string;
  tabBarActive: string;
  tabBarInactive: string;
  tabBarBorder: string;
  overlay: string;
  skeleton: string;
  skeletonHighlight: string;
}

export type ThemeName =
  | 'coral'
  | 'aurora'
  | 'twilight'
  | 'dawnGold'
  | 'oceanDeep'
  | 'sakura'
  | 'midnight';

export interface Theme {
  name: ThemeName;
  colors: ThemeColors;
}
