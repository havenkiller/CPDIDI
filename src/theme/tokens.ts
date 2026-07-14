// ===== Design Tokens =====

// ===== 间距 (4px - 64px) =====
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  xxxxl: 64,
} as const;

// ===== 圆角 (6px - 24px) =====
export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 999,
} as const;

// ===== 阴影 =====
// 注意: shadowColor 需从主题动态获取，使用 useColors().border
// 示例: const { border } = useColors();
//       const shadowStyle = { ...shadows.md, shadowColor: border };
export const shadows = {
  sm: {
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.06)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  lg: {
    boxShadow: '0 12px 32px rgba(0, 0, 0, 0.08)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 32,
    elevation: 5,
  },
} as const;

// ===== 统一常量 =====
export const HEADER_TOP = 60;
