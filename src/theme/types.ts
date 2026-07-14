// ===== Theme System Type Definitions =====

export interface ThemeColors {
  // 主色
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryHover: string;
  primaryActive: string;
  // 辅助色
  secondary: string;
  secondaryLight: string;
  // 情感色
  love: string;
  calm: string;
  warm: string;
  // 背景
  bg: string;
  bgSecondary: string;
  surfaceElevated: string;
  surfaceSunken: string;
  // 卡片
  card: string;
  border: string;
  divider: string;
  // 文字
  textPrimary: string;
  textSecondary: string;
  textLight: string;
  textWhite: string;
  textDisabled: string;
  // 语义色
  success: string;
  warning: string;
  error: string;
  // Tab栏
  tabBarBg: string;
  tabBarActive: string;
  tabBarInactive: string;
  tabBarBorder: string;
  // 覆盖层
  overlay: string;
  backdrop: string;
  // 骨架屏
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
