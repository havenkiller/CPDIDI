import React, { useState, useCallback } from 'react';
import { formatDatetime } from '../utils/date';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';
import { useColors, spacing, radius, shadows, HEADER_TOP } from '../theme';
import { Ionicons, MaterialCommunityIcons } from '../utils/icons';
import * as api from '../services/api';
import { showConfirm } from '../utils/confirm';
import { AnimatedPressable, FadeInView, SkeletonCard } from '../components';
import { SwipeableRow } from '../components/SwipeableRow';

interface ConflictItem {
  id: number;
  title: string | null;
  description: string;
  tags: string[];
  created_at: string;
}

export default function MinefieldScreen() {
  const colors = useColors();
  const [conflicts, setConflicts] = useState<ConflictItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [showDetail, setShowDetail] = useState(false);

  const fetchConflicts = useCallback(async (isRefresh = false) => {
    if (!api.getToken()) return;
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const data = await api.conflicts.list();
      setConflicts(data);
    } catch (e: any) {
      console.log('Failed to fetch conflicts:', e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    fetchConflicts();
  }, [fetchConflicts]);

  const openDetail = async (id: number) => {
    try {
      const detail = await api.conflicts.get(id);
      setSelected(detail);
      setShowDetail(true);
    } catch (e: any) {
      console.log('Failed to fetch detail:', e.message);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.conflicts.delete(id);
      setConflicts(prev => prev.filter(c => c.id !== id));
    } catch (e: any) {
      Alert.alert('删除失败', e.message || '请稍后重试');
    }
  };

  const tagColors: Record<string, string> = {
    '沟通方式': '#E8735A', '安全感': '#8B6B9D', '被忽视': '#E85A5A',
    '情绪价值': '#FF6B8A', '独立性': '#6BB5B5', '信任': '#6BBF75',
    '期待落差': '#FFB347', '表达方式': '#E8735A', '尊重': '#6BB5B5',
    '关心': '#6BBF75', '理解': '#8B6B9D', '陪伴': '#6BB5B5',
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <SkeletonCard height={100} style={{ marginBottom: spacing.md }} />
        <SkeletonCard height={100} style={{ marginBottom: spacing.md }} />
        <SkeletonCard height={100} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bgSecondary }]}>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Ionicons name="list-outline" size={28} color={colors.textPrimary} />
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>雷区记录</Text>
        </View>
        <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
          {conflicts.length > 0
            ? `已记录 ${conflicts.length} 次冲突分析`
            : '还没有分析记录'}
        </Text>
      </View>

      <FlatList
        data={conflicts}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchConflicts(true)}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={[styles.emptyIconWrap, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="heart-outline" size={36} color={colors.primary} />
            </View>
            <Text style={[styles.emptyText, { color: colors.textPrimary }]}>还没有雷区记录</Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>完成一次冲突分析后，结果会出现在这里</Text>
            <Text style={[styles.emptyHint, { color: colors.textLight }]}>点击下方「分析」标签开始第一次分析</Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <FadeInView delay={index * 80}>
            <SwipeableRow
              onDelete={() => {
                showConfirm('确认删除', '确定要从雷区中删除这条记录吗？', '删除', () => {
                  handleDelete(item.id);
                });
              }}
            >
              <View style={styles.cardRow}>
                <AnimatedPressable
                  style={[styles.card, { backgroundColor: colors.card }]}
                  onPress={() => openDetail(item.id)}
                  pressScale={0.98}
                  accessibilityLabel="查看冲突分析详情"
                >
                  <Text style={[styles.cardDesc, { color: colors.textPrimary }]} numberOfLines={2}>
                    {item.description}
                  </Text>
                  <View style={styles.cardFooter}>
                    <View style={styles.tagRow}>
                      {(item.tags || []).slice(0, 3).map((tag) => (
                        <View
                          key={tag}
                          style={[styles.tag, { backgroundColor: (tagColors[tag] || colors.primary) + '20' }]}
                        >
                          <Text style={[styles.tagText, { color: tagColors[tag] || colors.primary }]}>
                            {tag}
                          </Text>
                        </View>
                      ))}
                    </View>
                    <Text style={[styles.cardDate, { color: colors.textLight }]}>{formatDatetime(item.created_at)}</Text>
                  </View>
                </AnimatedPressable>
                <AnimatedPressable
                  style={styles.deleteBtn}
                  onPress={() => {
                    showConfirm('确认删除', '确定要从雷区中删除这条记录吗？', '删除', () => {
                      handleDelete(item.id);
                    });
                  }}
                  pressScale={0.9}
                  accessibilityLabel="删除这条记录"
                >
                  <Ionicons name="trash-outline" size={20} color={colors.textLight} />
                </AnimatedPressable>
              </View>
            </SwipeableRow>
          </FadeInView>
        )}
      />

      <Modal visible={showDetail} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modal, { backgroundColor: colors.bg }]}>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>冲突分析详情</Text>
                <TouchableOpacity onPress={() => setShowDetail(false)} accessibilityLabel="关闭详情">
                  <Text style={[styles.modalClose, { color: colors.primary }]}>关闭</Text>
                </TouchableOpacity>
              </View>

              {selected && (
                <>
                  <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>事件描述</Text>
                  <Text style={[styles.detailText, { color: colors.textPrimary, backgroundColor: colors.bgSecondary }]}>{selected.description}</Text>

                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>你的信息</Text>
                    <Text style={[styles.detailValue, { color: colors.textPrimary }]}>
                      {selected.self_mbti || '-'} / {selected.self_zodiac || '-'} / {selected.self_gender || '-'}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>对方信息</Text>
                    <Text style={[styles.detailValue, { color: colors.textPrimary }]}>
                      {selected.partner_mbti || '-'} / {selected.partner_zodiac || '-'} / {selected.partner_gender || '-'}
                    </Text>
                  </View>

                  {selected.root_cause && (
                    <ResultBlock title="根本原因" content={selected.root_cause} color={colors.primary} colors={colors} iconName="search-outline" />
                  )}
                  {selected.apology_focus && (
                    <ResultBlock title="道歉重点" content={selected.apology_focus} color={colors.secondary} colors={colors} iconName="chatbubble-outline" />
                  )}
                  {selected.action_tips && (
                    <ResultBlock title="补救行动" content={selected.action_tips} color={colors.calm} colors={colors} iconName="target" />
                  )}
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function ResultBlock({ title, content, color, colors, iconName }: { title: string; content: string; color: string; colors: any; iconName?: string }) {
  const IconComp = iconName === 'target' || iconName === 'bullseye'
    ? MaterialCommunityIcons
    : Ionicons;
  return (
    <View style={[resultStyles.block, { borderLeftColor: color, backgroundColor: colors.card }]}>
      <View style={resultStyles.titleRow}>
        {iconName ? <IconComp name={iconName as any} size={18} color={color} style={{ marginRight: 6 }} /> : null}
        <Text style={[resultStyles.blockTitle, { color: colors.textPrimary }]}>{title}</Text>
      </View>
      <Text style={[resultStyles.blockContent, { color: colors.textPrimary }]}>{content}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: 14, marginTop: spacing.md },
  header: { padding: spacing.xl, paddingTop: HEADER_TOP },
  headerTitle: { fontSize: 28, fontWeight: '700' },
  headerSub: { fontSize: 15, marginTop: spacing.xs },
  list: { padding: spacing.xl, paddingTop: 0 },
  cardRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  card: { flex: 1, borderRadius: 16, padding: spacing.lg, ...shadows.sm },
  deleteBtn: { padding: spacing.md, marginLeft: spacing.sm },
  cardDesc: { fontSize: 14, lineHeight: 20 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md },
  tagRow: { flexDirection: 'row', gap: spacing.xs, flex: 1, flexWrap: 'wrap' },
  tag: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
  tagText: { fontSize: 11, fontWeight: '600' },
  cardDate: { fontSize: 12, marginLeft: spacing.sm },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyIconWrap: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  emptyText: { fontSize: 18, fontWeight: '600' },
  emptySub: { fontSize: 14, marginTop: spacing.sm, textAlign: 'center', lineHeight: 22 },
  emptyHint: { fontSize: 13, marginTop: spacing.sm, textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  modal: { flex: 1, marginTop: 80, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  modalContent: { padding: spacing.xl, paddingBottom: 60 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  modalClose: { fontSize: 16, fontWeight: '600' },
  detailLabel: { fontSize: 13, fontWeight: '600', marginTop: spacing.lg, marginBottom: spacing.xs },
  detailText: { fontSize: 15, lineHeight: 22, padding: spacing.md, borderRadius: radius.md },
  detailRow: {},
  detailValue: { fontSize: 15 },
});

const resultStyles = StyleSheet.create({
  block: { borderRadius: 16, padding: spacing.lg, borderLeftWidth: 1, marginTop: spacing.lg, ...shadows.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  blockTitle: { fontSize: 17, fontWeight: '700' },
  blockContent: { fontSize: 14, lineHeight: 22 },
});
