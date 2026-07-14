import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useColors, spacing, radius, shadows } from '../theme';
import * as api from '../services/api';
import {
  ICON_BLINDBOX_GIFT, ICON_BLINDBOX_CHECK, ICON_BLINDBOX_HOURGLASS,
  ICON_BLINDBOX_LOCK, ICON_BLINDBOX_CELEBRATION, ICON_BLINDBOX_REFRESH, ICON_BLINDBOX_EMPTY,
  AppIcon,
} from '../utils/icons';

// ── Types ──

interface Conflict {
  id: number;
  title: string | null;
  description: string;
  tags: string[];
  created_at: string;
}

interface Punishment {
  id: number;
  conflict_id?: number;
  punishment_type: string;
  content: string;
  status: string;
  created_at?: string;
  completed_at?: string;
}

// ── Helpers ──

import { formatDate } from '../utils/date';

// ── Component ──

export default function BlindBoxScreen() {
  const colors = useColors();

  // ── Auth ──
  const [hasToken, setHasToken] = useState(!!api.getToken());
  const [checkingAuth, setCheckingAuth] = useState(true);

  // ── Data ──
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [punishments, setPunishments] = useState<Punishment[]>([]);
  const [loading, setLoading] = useState(false);

  // ── Draw state ──
  const [selectedConflictId, setSelectedConflictId] = useState<number | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawnPunishment, setDrawnPunishment] = useState<Punishment | null>(null);
  const [completing, setCompleting] = useState(false);

  // ── Animations ──
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  // ── Type config ──
  const TYPE_CONFIG: Record<string, { label: string; color: string }> = {
    action: { label: '做一件事', color: colors.primary },
    gift: { label: '送礼物', color: colors.love },
    other: { label: '其他', color: colors.warm },
  };
  const DEFAULT_TYPE = { label: '其他', color: colors.warm };

  // ── Auth check on mount ──
  useEffect(() => {
    const token = api.getToken();
    setHasToken(!!token);
    setCheckingAuth(false);
  }, []);

  // ── Load data after auth confirmed ──
  useEffect(() => {
    if (hasToken) {
      loadData();
    }
  }, [hasToken]);

  // ── Data loading ──
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [conflictList, punishmentList] = await Promise.all([
        api.conflicts.list(),
        api.punishments.list(),
      ]);
      setConflicts(conflictList || []);
      setPunishments(punishmentList || []);
    } catch (err: any) {
      if (err?.message?.includes('401') || err?.message?.includes('Unauthorized')) {
        setHasToken(false);
      }
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const conflictsWithoutPunishment = conflicts.filter(
    (c) => !punishments.some((p) => p.conflict_id === c.id),
  );

  // ── Draw ──
  const startDraw = useCallback(
    async (conflictId: number) => {
      setSelectedConflictId(conflictId);
      setIsDrawing(true);
      setDrawnPunishment(null);
      cardScale.setValue(0);
      cardOpacity.setValue(0);

      const shakeSequence = [
        Animated.timing(shakeAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -1, duration: 150, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0.8, duration: 120, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -0.8, duration: 120, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0.4, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -0.4, duration: 100, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
      ];

      Animated.sequence(shakeSequence).start();

      try {
        const punishment = await api.punishments.draw(conflictId);

        setTimeout(() => {
          setIsDrawing(false);
          setDrawnPunishment(punishment);
          setPunishments((prev) => [punishment, ...prev]);

          Animated.parallel([
            Animated.spring(cardScale, {
              toValue: 1,
              friction: 6,
              tension: 100,
              useNativeDriver: true,
            }),
            Animated.timing(cardOpacity, {
              toValue: 1,
              duration: 300,
              useNativeDriver: true,
            }),
          ]).start();
        }, 1200);
      } catch (err: any) {
        setIsDrawing(false);
        Alert.alert('错误', '抽取失败，请重试');
      }
    },
    [shakeAnim, cardScale, cardOpacity],
  );

  // ── Complete ──
  const completePunishment = useCallback(
    async (punishmentId: number) => {
      setCompleting(true);
      try {
        const updated = await api.punishments.complete(punishmentId);
        const completedPunishment: Punishment = {
          ...updated,
          status: 'completed',
          completed_at: new Date().toISOString(),
        };
        setPunishments((prev) =>
          prev.map((p) => (p.id === punishmentId ? completedPunishment : p)),
        );
        if (drawnPunishment?.id === punishmentId) {
          setDrawnPunishment(completedPunishment);
        }
      } catch (err: any) {
        Alert.alert('错误', '操作失败，请重试');
      } finally {
        setCompleting(false);
      }
    },
    [drawnPunishment],
  );

  const shakeRotation = shakeAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-8deg', '8deg'],
  });

  const getTypeConfig = (type: string) => TYPE_CONFIG[type] || DEFAULT_TYPE;

  // ── Render: checking auth ──
  if (checkingAuth) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // ── Render: no token ──
  if (!hasToken) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.bg }]}>
        <View style={{ marginBottom: spacing.md }}><AppIcon source={ICON_BLINDBOX_LOCK} size={48} /></View>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>请先登录</Text>
        <Text style={[styles.emptySubtext, { color: colors.textLight }]}>登录后即可使用盲盒惩罚功能</Text>
      </View>
    );
  }

  // ── Render: loading ──
  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>加载中...</Text>
      </View>
    );
  }

  // ── Render: main ──
  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, justifyContent: 'center' }}>
          <AppIcon source={ICON_BLINDBOX_GIFT} size={28} />
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>盲盒惩罚</Text>
        </View>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>给 TA 一点小教训，长记性</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isDrawing && (
          <View style={styles.drawArea}>
            <Animated.View
              style={[
                styles.giftBox,
                { backgroundColor: colors.card },
                { transform: [{ rotate: shakeRotation }] },
              ]}
            >
              <AppIcon source={ICON_BLINDBOX_GIFT} size={64} />
            </Animated.View>
            <Text style={[styles.drawingText, { color: colors.textSecondary }]}>抽取中...</Text>
          </View>
        )}

        {!isDrawing && drawnPunishment && (
          <Animated.View
            style={[
              styles.punishmentCard,
              {
                backgroundColor: colors.card,
                borderColor: getTypeConfig(drawnPunishment.punishment_type).color,
                transform: [{ scale: cardScale }],
                opacity: cardOpacity,
              },
            ]}
          >
            <View style={styles.punishmentCardHeader}>
              <View
                style={[
                  styles.typeBadge,
                  { backgroundColor: getTypeConfig(drawnPunishment.punishment_type).color },
                ]}
              >
                <Text style={styles.typeBadgeText}>
                  {getTypeConfig(drawnPunishment.punishment_type).label}
                </Text>
              </View>
              <Text style={[styles.statusText, { color: colors.textSecondary }]}>
                {drawnPunishment.status === 'completed' ? '已完成' : '待完成'}
              </Text>
            </View>

            <Text style={[styles.punishmentContent, { color: colors.textPrimary }]}>{drawnPunishment.content}</Text>

            {drawnPunishment.status === 'pending' ? (
              <TouchableOpacity
                style={[styles.completeButton, { backgroundColor: colors.success }]}
                onPress={() => completePunishment(drawnPunishment.id)}
                disabled={completing}
                activeOpacity={0.7}
              >
                {completing ? (
                  <ActivityIndicator color={colors.textWhite} size="small" />
                ) : (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <AppIcon source={ICON_BLINDBOX_CHECK} size={18} />
                    <Text style={styles.completeButtonText}>标记已完成</Text>
                  </View>
                )}
              </TouchableOpacity>
            ) : (
              <View style={[styles.completedBadge, { borderColor: colors.success }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <AppIcon source={ICON_BLINDBOX_CHECK} size={14} />
                  <Text style={[styles.completedBadgeText, { color: colors.success }]}>
                    已完成
                    {drawnPunishment.completed_at
                      ? ` ${formatDate(drawnPunishment.completed_at)}`
                      : ''}
                  </Text>
                </View>
              </View>
            )}
          </Animated.View>
        )}

        {!isDrawing && !drawnPunishment && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>选择一个冲突</Text>

            {conflictsWithoutPunishment.length === 0 ? (
              <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
                <View style={{ marginBottom: spacing.md }}><AppIcon source={ICON_BLINDBOX_CELEBRATION} size={48} /></View>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>所有冲突都已抽取过惩罚</Text>
                <Text style={[styles.emptySubtext, { color: colors.textLight }]}>没有待处理的冲突啦～</Text>
              </View>
            ) : (
              conflictsWithoutPunishment.map((conflict) => (
                <View key={conflict.id} style={[styles.conflictCard, { backgroundColor: colors.card }]}>
                  <View style={styles.conflictInfo}>
                    <Text style={[styles.conflictDescription, { color: colors.textPrimary }]} numberOfLines={2}>
                      {conflict.title || conflict.description}
                    </Text>
                    {conflict.tags && conflict.tags.length > 0 && (
                      <View style={styles.tagsRow}>
                        {conflict.tags.map((tag, i) => (
                          <View key={i} style={[styles.tag, { backgroundColor: colors.bg }]}>
                            <Text style={[styles.tagText, { color: colors.textSecondary }]}>{tag}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                    <Text style={[styles.conflictDate, { color: colors.textSecondary }]}>
                      {formatDate(conflict.created_at)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.drawButton, { backgroundColor: colors.primary }]}
                    onPress={() => startDraw(conflict.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.drawButtonText}>抽取盲盒</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}

        {!isDrawing && drawnPunishment && conflictsWithoutPunishment.length > 0 && (
          <TouchableOpacity
            style={[styles.drawAnotherButton, { backgroundColor: colors.card, borderColor: colors.primary }]}
            onPress={() => {
              setDrawnPunishment(null);
              setSelectedConflictId(null);
            }}
            activeOpacity={0.7}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <AppIcon source={ICON_BLINDBOX_REFRESH} size={20} />
              <Text style={[styles.drawAnotherText, { color: colors.primary }]}>再来一盒</Text>
            </View>
          </TouchableOpacity>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>惩罚历史</Text>

          {punishments.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
              <View style={{ marginBottom: spacing.md }}><AppIcon source={ICON_BLINDBOX_EMPTY} size={48} /></View>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>暂无惩罚记录</Text>
            </View>
          ) : (
            punishments.map((punishment) => {
              const typeCfg = getTypeConfig(punishment.punishment_type);
              const isCurrentDrawn = drawnPunishment?.id === punishment.id;
              return (
                <View
                  key={punishment.id}
                  style={[
                    styles.historyCard,
                    { backgroundColor: colors.card, borderLeftColor: typeCfg.color },
                    isCurrentDrawn && { borderColor: colors.primary, backgroundColor: colors.primaryLight },
                  ]}
                >
                  <View style={styles.historyContent}>
                    <Text style={[styles.historyTypeLabel, { color: colors.textSecondary }]}>{typeCfg.label}</Text>
                    <Text style={[styles.historySnippet, { color: colors.textPrimary }]} numberOfLines={1}>
                      {punishment.content}
                    </Text>
                  </View>
                  <View style={styles.historyStatus}>
                    {punishment.status === 'completed' ? (
                      <AppIcon source={ICON_BLINDBOX_CHECK} size={20} />
                    ) : (
                      <TouchableOpacity
                        onPress={() => completePunishment(punishment.id)}
                        disabled={completing}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <AppIcon source={ICON_BLINDBOX_HOURGLASS} size={20} />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

// ── Styles ──

const styles = StyleSheet.create({
  // Layout
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  header: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    ...shadows.sm,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 36,
  },
  headerSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: spacing.xs,
    lineHeight: 24,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  drawArea: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
  },
  giftBox: {
    width: 120,
    height: 120,
    borderRadius: radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  drawingText: {
    marginTop: spacing.lg,
    fontSize: 16,
    lineHeight: 24,
  },
  punishmentCard: {
    borderRadius: radius.lg,
    borderWidth: 3,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  punishmentCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  typeBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  typeBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 24,
  },
  statusText: {
    fontSize: 14,
    lineHeight: 24,
  },
  punishmentContent: {
    fontSize: 18,
    lineHeight: 28,
    marginBottom: spacing.lg,
    fontWeight: '500',
  },
  completeButton: {
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  completedBadge: {
    backgroundColor: '#F0FAF0',
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
  },
  completedBadgeText: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 24,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: spacing.md,
    lineHeight: 24,
  },
  conflictCard: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.sm,
  },
  conflictInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  conflictDescription: {
    fontSize: 15,
    lineHeight: 24,
    fontWeight: '500',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  tagText: {
    fontSize: 12,
    lineHeight: 24,
  },
  conflictDate: {
    fontSize: 12,
    marginTop: spacing.xs,
    lineHeight: 24,
  },
  drawButton: {
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...shadows.sm,
  },
  drawButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 24,
  },
  drawAnotherButton: {
    borderRadius: radius.md,
    borderWidth: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  drawAnotherText: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 24,
  },
  emptyCard: {
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.sm,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  emptySubtext: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: spacing.xs,
    lineHeight: 24,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 15,
    lineHeight: 24,
  },
  historyCard: {
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 1,
    ...shadows.sm,
  },
  historyContent: {
    flex: 1,
    marginRight: spacing.md,
  },
  historyTypeLabel: {
    fontSize: 12,
    lineHeight: 24,
  },
  historySnippet: {
    fontSize: 14,
    lineHeight: 24,
  },
  historyStatus: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
