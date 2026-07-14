import React from 'react';
import { Image, ImageStyle, View, Text, StyleSheet } from 'react-native';

// ===== MoreScreen icons =====
export const ICON_MORE_FEED = require('../../assets/icons/more-feed.png');
export const ICON_MORE_EXPENSE = require('../../assets/icons/more-expense.png');
export const ICON_MORE_BLINDBOX = require('../../assets/icons/more-blindbox.png');
export const ICON_MORE_PLUS = require('../../assets/icons/more-plus.png');

// ===== FeedScreen icons =====
export const ICON_FEED_GLOBE = require('../../assets/icons/feed-globe.png');
export const ICON_FEED_BULB = require('../../assets/icons/feed-bulb.png');
export const ICON_FEED_HEART = require('../../assets/icons/feed-heart.png');
export const ICON_FEED_HEART_OUTLINE = require('../../assets/icons/feed-heart-outline.png');
export const ICON_FEED_SEEDLING = require('../../assets/icons/feed-seedling.png');

// ===== ExpenseScreen icons =====
export const ICON_EXPENSE_WALLET = require('../../assets/icons/expense-wallet.png');
export const ICON_EXPENSE_CHECK = require('../../assets/icons/expense-check.png');
export const ICON_EXPENSE_CARD = require('../../assets/icons/expense-card.png');
export const ICON_EXPENSE_EMPTY = require('../../assets/icons/expense-empty.png');
export const ICON_EXPENSE_LOCK = require('../../assets/icons/expense-lock.png');

// Category icons
export const ICON_EXPENSE_FOOD = require('../../assets/icons/expense-food.png');
export const ICON_EXPENSE_SHOPPING = require('../../assets/icons/expense-shopping.png');
export const ICON_EXPENSE_TRANSPORT = require('../../assets/icons/expense-transport.png');
export const ICON_EXPENSE_GAME = require('../../assets/icons/expense-game.png');
export const ICON_EXPENSE_HOUSING = require('../../assets/icons/expense-housing.png');
export const ICON_EXPENSE_OTHER = require('../../assets/icons/expense-other.png');

// ===== BlindBoxScreen icons =====
export const ICON_BLINDBOX_GIFT = require('../../assets/icons/blindbox-gift.png');
export const ICON_BLINDBOX_CHECK = require('../../assets/icons/blindbox-check.png');
export const ICON_BLINDBOX_HOURGLASS = require('../../assets/icons/blindbox-hourglass.png');
export const ICON_BLINDBOX_LOCK = require('../../assets/icons/blindbox-lock.png');
export const ICON_BLINDBOX_CELEBRATION = require('../../assets/icons/blindbox-celebration.png');
export const ICON_BLINDBOX_REFRESH = require('../../assets/icons/blindbox-refresh.png');
export const ICON_BLINDBOX_EMPTY = require('../../assets/icons/blindbox-empty.png');

// ===== Tab bar icons =====
export const ICON_TAB_ANALYZE = require('../../assets/icons/tab-analyze.png');
export const ICON_TAB_MINEFIELD = require('../../assets/icons/tab-minefield.png');
export const ICON_TAB_DASHBOARD = require('../../assets/icons/tab-dashboard.png');
export const ICON_TAB_PROFILE_MALE = require('../../assets/icons/tab-profile-male.png');
export const ICON_TAB_PROFILE_FEMALE = require('../../assets/icons/tab-profile-female.png');
export const ICON_TAB_MORE = require('../../assets/icons/tab-more.png');

// ===== Vector Icons (replacing emoji UI icons) =====
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export { Ionicons, MaterialCommunityIcons };

/** Render an Ionicons icon with the given name, size, and color. */
export function IonIcon({ name, size = 22, color, style }: {
  name: any;
  size?: number;
  color?: string;
  style?: any;
}) {
  return <Ionicons name={name} size={size} color={color} style={style} />;
}

/** Render a MaterialCommunityIcons icon. */
export function MciIcon({ name, size = 22, color, style }: {
  name: any;
  size?: number;
  color?: string;
  style?: any;
}) {
  return <MaterialCommunityIcons name={name} size={size} color={color} style={style} />;
}

// ===== Helper component =====
const DEFAULT_SIZE = 26;

interface IconProps {
  source: any;
  size?: number;
  style?: ImageStyle;
  color?: string;
}

/** Professional icon component - auto-sizes and handles opacity */
export function AppIcon({ source, size = DEFAULT_SIZE, style }: IconProps) {
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <Image
        source={source}
        style={[{ width: size, height: size }, style]}
        resizeMode="contain"
      />
    </View>
  );
}

/** Category icons mapping for ExpenseScreen */
export const EXPENSE_CATEGORY_ICONS: Record<string, any> = {
  '餐饮': ICON_EXPENSE_FOOD,
  '购物': ICON_EXPENSE_SHOPPING,
  '交通': ICON_EXPENSE_TRANSPORT,
  '娱乐': ICON_EXPENSE_GAME,
  '住宿': ICON_EXPENSE_HOUSING,
  '其他': ICON_EXPENSE_OTHER,
};

/** Render a category icon with circle background */
export function CategoryIcon({ category, size = 24 }: { category: string; size?: number }) {
  const src = EXPENSE_CATEGORY_ICONS[category];
  if (!src) return <Text style={{ fontSize: size }}>●</Text>;
  return <AppIcon source={src} size={size} />;
}
