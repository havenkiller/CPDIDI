import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export { Ionicons, MaterialCommunityIcons };

// ===== Unified Icon Component =====
// Auto-detects icon family from name prefix.
// Usage: <Icon name="heart-outline" size={24} color="#000" />
//        <Icon name="food" library="MaterialCommunityIcons" size={20} />

type IconLibrary = 'Ionicons' | 'MaterialCommunityIcons';

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  library?: IconLibrary;
  style?: any;
}

export function Icon({
  name,
  size = 22,
  color = '#8A7E74',
  library,
  style,
}: IconProps) {
  if (library === 'MaterialCommunityIcons') {
    return (
      <MaterialCommunityIcons
        name={name as any}
        size={size}
        color={color}
        style={style}
      />
    );
  }
  return (
    <Ionicons name={name as any} size={size} color={color} style={style} />
  );
}

// ===== Legacy Wrappers (backward compatible) =====

/** @deprecated Use <Icon name="..." /> instead */
export function IonIcon({ name, size = 22, color, style }: {
  name: any;
  size?: number;
  color?: string;
  style?: any;
}) {
  return <Ionicons name={name} size={size} color={color} style={style} />;
}

/** @deprecated Use <Icon name="..." library="MaterialCommunityIcons" /> instead */
export function MciIcon({ name, size = 22, color, style }: {
  name: any;
  size?: number;
  color?: string;
  style?: any;
}) {
  return <MaterialCommunityIcons name={name} size={size} color={color} style={style} />;
}

// ===== Tab Bar Icons =====
export const TAB_ICONS: Record<string, { focused: string; default: string }> = {
  '分析': { focused: 'analytics', default: 'analytics-outline' },
  '雷区': { focused: 'flash', default: 'flash-outline' },
  '仪表盘': { focused: 'grid', default: 'grid-outline' },
  '我的': { focused: 'person', default: 'person-outline' },
  '更多': { focused: 'ellipsis-horizontal', default: 'ellipsis-horizontal-outline' },
};

// ===== Expense Category Icons =====
export const EXPENSE_CATEGORY_ICONS: Record<string, { name: string; library: IconLibrary }> = {
  '餐饮': { name: 'food', library: 'MaterialCommunityIcons' },
  '购物': { name: 'shopping-outline', library: 'MaterialCommunityIcons' },
  '交通': { name: 'car', library: 'MaterialCommunityIcons' },
  '娱乐': { name: 'gamepad-variant-outline', library: 'MaterialCommunityIcons' },
  '住宿': { name: 'home-outline', library: 'MaterialCommunityIcons' },
  '其他': { name: 'dots-horizontal', library: 'MaterialCommunityIcons' },
};

/** Render a category icon with circle background */
export function CategoryIcon({
  category,
  size = 24,
  color,
}: {
  category: string;
  size?: number;
  color?: string;
}) {
  const mapping = EXPENSE_CATEGORY_ICONS[category];
  if (!mapping) {
    return <Text style={{ fontSize: size, color }}>●</Text>;
  }
  return (
    <Icon
      name={mapping.name}
      library={mapping.library}
      size={size}
      color={color}
    />
  );
}

// ===== More Screen Feature Icons =====
export const MORE_FEATURE_ICONS: Record<string, { name: string; library: IconLibrary }> = {
  '动态广场': { name: 'globe-outline', library: 'Ionicons' },
  'AA记账': { name: 'wallet-outline', library: 'Ionicons' },
  '盲盒惩罚': { name: 'gift-outline', library: 'Ionicons' },
  '其他功能': { name: 'apps-outline', library: 'Ionicons' },
};

// ===== Feed Icons =====
export const FEED_ICONS = {
  globe: 'globe-outline',
  bulb: 'bulb-outline',
  heart: 'heart',
  heartOutline: 'heart-outline',
  seedling: 'leaf-outline',
} as const;

// ===== Removed PNG Assets =====
// All custom PNG icons have been migrated to @expo/vector-icons.
// Previously: require('../../assets/icons/tab-analyze.png'), etc.
// Old AppIcon component has been replaced by the unified <Icon> component.

/** @deprecated Use <Icon> component instead. */
export function AppIcon(_props: any) {
  console.warn('[Deprecated] AppIcon is deprecated. Use <Icon name="..." /> instead.');
  return null;
}
