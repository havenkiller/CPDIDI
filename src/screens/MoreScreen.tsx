import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme, useColors, spacing, radius, shadows, HEADER_TOP } from '../theme';
import type { ThemeName } from '../theme';
import { ICON_MORE_FEED, ICON_MORE_EXPENSE, ICON_MORE_BLINDBOX, ICON_MORE_PLUS, IonIcon } from '../utils/icons';
import { Card } from '../components/Card';

const THEME_OPTIONS: { key: ThemeName; label: string; color: string }[] = [
  { key: 'coral', label: '珊瑚', color: '#E8735A' },
  { key: 'aurora', label: '极光', color: '#5B9E8E' },
  { key: 'twilight', label: '暮光', color: '#8B6BAE' },
  { key: 'dawnGold', label: '晨曦', color: '#D4945A' },
  { key: 'oceanDeep', label: '深海', color: '#5A7E9E' },
  { key: 'sakura', label: '樱花', color: '#DE8A9A' },
  { key: 'midnight', label: '暗夜', color: '#E88A6A' },
];

interface Entry {
  name: string;
  icon: any;
  desc: string;
  screen?: string;
  color: string;
  comingSoon: boolean;
  ionicon?: boolean;
}

const ENTRIES: Entry[] = [
  { name: '分析广场', icon: ICON_MORE_FEED, desc: '看看其他情侣的分析案例', screen: 'Feed', color: '#6BB5B5', comingSoon: false },
  { name: 'AA记账', icon: ICON_MORE_EXPENSE, desc: '情侣开销一目了然', screen: 'Expenses', color: '#FFB347', comingSoon: false },
  { name: '盲盒惩罚', icon: ICON_MORE_BLINDBOX, desc: '给 TA 一点小教训', screen: 'BlindBox', color: '#E8735A', comingSoon: false },
  { name: '我的动态', icon: 'file-tray-full-outline', desc: '管理你发布的内容', screen: 'MyPosts', color: '#4A90D9', comingSoon: false, ionicon: true },
  { name: '纪念日', icon: 'calendar-outline', desc: '记录每个重要的日子', color: '#8B6BAE', comingSoon: true, ionicon: true },
  { name: '炒菜歌单', icon: 'musical-notes-outline', desc: '一起听歌的浪漫', color: '#D4945A', comingSoon: true, ionicon: true },
  { name: '位置共享', icon: 'location-outline', desc: '随时知道 TA 在哪里', color: '#5B9E8E', comingSoon: true, ionicon: true },
  { name: '一起看', icon: 'tv-outline', desc: '异地也能一起追剧', color: '#5A7E9E', comingSoon: true, ionicon: true },
  { name: '吃啥捏', icon: 'restaurant-outline', desc: '今天吃什么不纠结', color: '#DE8A9A', comingSoon: true, ionicon: true },
  { name: '小信箱', icon: 'mail-outline', desc: '给 TA 写一封情书', color: '#E88A6A', comingSoon: true, ionicon: true },
  { name: '每日打卡', icon: 'checkbox-outline', desc: '一起养成好习惯', color: '#6BBF75', comingSoon: true, ionicon: true },
  { name: '心愿单', icon: 'gift-outline', desc: '写下共同的小愿望', color: '#FF6B8A', comingSoon: true, ionicon: true },
  { name: '吵架冷静期', icon: 'timer-outline', desc: '冷静一下好好沟通', color: '#8A7A6A', comingSoon: true, ionicon: true },
];

const HOT_ENTRIES = ENTRIES.slice(0, 3);

export default function MoreScreen() {
  const navigation = useNavigation<any>();
  const colors = useColors();
  const { themeName, setTheme } = useTheme();

  const handlePress = (entry: Entry) => {
    if (entry.comingSoon) {
      Alert.alert('提示', '即将上线，敬请期待～');
    } else if (entry.screen) {
      navigation.navigate(entry.screen);
    }
  };

  const renderIcon = (entry: Entry, size: number = 48) => {
    if (entry.ionicon) {
      return <IonIcon name={entry.icon} size={size} color={entry.color} />;
    }
    return <Image source={entry.icon} style={{ width: size, height: size }} />;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bgSecondary }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Image source={ICON_MORE_PLUS} style={{ width: 28, height: 28 }} />
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>更多功能</Text>
          </View>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>探索 CPdidi 的更多可能</Text>
        </View>

        {/* Hot Recommendations - horizontal scroll */}
        <View style={styles.hotSection}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>热门推荐</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hotScroll}>
            {HOT_ENTRIES.map((entry) => (
              <TouchableOpacity
                key={entry.name}
                style={[styles.hotCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => handlePress(entry)}
                activeOpacity={0.7}
              >
                <View style={[styles.hotIconBg, { backgroundColor: entry.color + '20' }]}>
                  {renderIcon(entry, 28)}
                </View>
                <Text style={[styles.hotName, { color: colors.textPrimary }]} numberOfLines={1}>
                  {entry.name}
                </Text>
                <Text style={[styles.hotDesc, { color: colors.textSecondary }]} numberOfLines={1}>
                  {entry.desc}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* 2-column Feature Grid */}
        <View style={styles.grid}>
          {ENTRIES.map((entry) => (
            <TouchableOpacity
              key={entry.name}
              style={[
                styles.gridCard,
                {
                  backgroundColor: entry.comingSoon ? colors.bg : colors.card,
                  borderColor: entry.comingSoon ? colors.border : entry.color + '40',
                },
                !entry.comingSoon && { borderLeftColor: entry.color, borderLeftWidth: 3 },
                !entry.comingSoon && shadows.sm,
              ]}
              onPress={() => handlePress(entry)}
              activeOpacity={0.7}
            >
              {/* Coming soon badge */}
              {entry.comingSoon && (
                <View style={[styles.badge, { backgroundColor: colors.warning }]}>
                  <Text style={styles.badgeText}>即将上线</Text>
                </View>
              )}

              {/* Icon */}
              <View style={styles.gridIconWrap}>
                {renderIcon(entry, 44)}
              </View>

              {/* Feature name */}
              <Text
                style={[
                  styles.gridName,
                  { color: entry.comingSoon ? colors.textSecondary : colors.textPrimary },
                ]}
                numberOfLines={1}
              >
                {entry.name}
              </Text>

              {/* Description */}
              <Text
                style={[
                  styles.gridDesc,
                  { color: entry.comingSoon ? colors.textLight : colors.textSecondary },
                ]}
                numberOfLines={2}
              >
                {entry.desc}
              </Text>
            </TouchableOpacity>
          ))}
          {ENTRIES.length > 12 && (
            <TouchableOpacity
              key="more-button"
              style={styles.moreButton}
              activeOpacity={0.7}
              onPress={() => {}}
            >
              <Text style={[styles.moreButtonText, { color: colors.primary }]}>查看更多</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Theme Selector (unchanged) */}
        <Card borderless style={styles.themeCard}>
          <Text style={[styles.themeSectionTitle, { color: colors.textPrimary }]}>主题配色</Text>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map(({ key, label, color }) => {
              const isActive = themeName === key;
              return (
                <TouchableOpacity
                  key={key}
                  style={styles.themeSwatch}
                  onPress={() => setTheme(key)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.swatchDot,
                      { backgroundColor: color },
                      isActive && { borderColor: colors.textPrimary, borderWidth: 2.5 },
                    ]}
                  />
                  <Text
                    style={[
                      styles.swatchLabel,
                      { color: isActive ? colors.textPrimary : colors.textSecondary },
                      isActive && styles.swatchLabelActive,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: spacing.xl, paddingTop: 0 },
  header: { paddingTop: HEADER_TOP, marginBottom: spacing.lg },
  headerTitle: { fontSize: 28, fontWeight: '700' },
  headerSub: { fontSize: 15, marginTop: spacing.xs },

  // Hot recommendations
  hotSection: { marginBottom: spacing.lg },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: spacing.md },
  hotScroll: { gap: spacing.md, paddingBottom: spacing.xs },
  hotCard: {
    width: 140,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    gap: spacing.sm,
  },
  hotIconBg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hotName: { fontSize: 15, fontWeight: '600' },
  hotDesc: { fontSize: 12, textAlign: 'center' },

  // 2-column Feature Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  gridCard: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: spacing.md,
  },
  badge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    borderRadius: radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: { fontSize: 10, color: '#FFFFFF', fontWeight: '600' },
  gridIconWrap: {
    marginBottom: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridName: { fontSize: 15, fontWeight: '700', textAlign: 'center' },
  gridDesc: { fontSize: 12, marginTop: 2, textAlign: 'center', lineHeight: 16 },

  // More button (when entries exceed 12)
  moreButton: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  moreButtonText: { fontSize: 15, fontWeight: '600' },

  // Theme selector (unchanged)
  themeCard: { marginTop: spacing.sm },
  themeSectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: spacing.lg },
  themeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  themeSwatch: { alignItems: 'center', gap: spacing.xs },
  swatchDot: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: 'transparent' },
  swatchLabel: { fontSize: 11 },
  swatchLabelActive: { fontWeight: '600' },
});
