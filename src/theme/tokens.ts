// ===== Design Tokens =====

// ===== 间距 (4px - 48px) =====
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

// ===== 圆角 (8px - 24px) =====
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

// ===== 阴影 =====
const shadowBase = {
  shadowColor: '#2D1B14' as string,
};

export const shadows = {
  sm: {
    ...shadowBase,
    boxShadow: '0 1px 4px rgba(45, 27, 20, 0.06)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  md: {
    ...shadowBase,
    boxShadow: '0 2px 8px rgba(45, 27, 20, 0.08)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    ...shadowBase,
    boxShadow: '0 4px 16px rgba(45, 27, 20, 0.12)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 5,
  },
} as const;

// ===== 统一常量 =====
export const HEADER_TOP = 60;
