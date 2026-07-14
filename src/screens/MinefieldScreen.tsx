import React, { useState, useCallback } from 'react';
import { formatDatetime } from '../utils/date';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';
import { Icon } from '../utils/icons';
import { useColors, spacing, radius, shadows, HEADER_TOP, createTypography } from '../theme';
import { globalStyles } from '../theme/globalStyles';
import * as api from '../services/api';
import { showConfirm } from '../utils/confirm';
import { AnimatedPressable, FadeInView, SkeletonCard, Card, EmptyState, Badge } from '../components';
import { SwipeableRow } from '../components/SwipeableRow';
import { TAG_COLORS } from '../constants';

interface ConflictItem {
  id: number;
  title: string | null;
  description: string;
  tags: string[];
  created_at: string;
}

export default function MinefieldScreen() {
  const colors = useColors();
  const typo = createTypography(colors);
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

  const tagColors = TAG_COLORS;

  if (loading) {
    return (
      <View style={[globalStyles.fill, globalStyles.center, { backgroundColor: colors.bg }]}>
        <SkeletonCard height={100} style={{ marginBottom: spacing.md }} />
        <SkeletonCard height={100} style={{ marginBottom: spacing.md }} />
        <SkeletonCard height={100} />
      </View>
    );
  }

  return (
    <View style={[globalStyles.fill, { backgroundColor: colors.bgSecondary }]}>
      <View style={styles.header}>
        <View style={[globalStyles.row, { alignItems: 'center', gap: spacing.sm }]}>
          <Icon name="list-outline" size={28} color={colors.textPrimary} />
          <Text style={typo.displaySmall}>雷区记录</Text>
        </View>
        <Text style={[typo.bodySecondary, { marginTop: spacing.xs }]}>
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
          <EmptyState icon="flash-outline" title="还没有雷区记录" description="分析矛盾后可以保存到这里" />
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
                <Card
                  variant="elevated"
                  onPress={() => openDetail(item.id)}
                >
                  <Text style={typo.body} numberOfLines={2}>
                    {item.description}
                  </Text>
                  <View style={[globalStyles.spaceBetween, { marginTop: spacing.md }]}>
                    <View style={[globalStyles.row, { gap: spacing.xs, flex: 1, flexWrap: 'wrap' }]}>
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
                    <Text style={[typo.caption, { marginLeft: spacing.sm }]}>{formatDatetime(item.created_at)}</Text>
                  </View>
                </Card>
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
                  <Icon name="trash-outline" size={20} color={colors.textLight} />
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
                <Text style={typo.sectionTitle}>冲突分析详情</Text>
                <TouchableOpacity onPress={() => setShowDetail(false)} accessibilityLabel="关闭详情">
                  <Text style={[typo.button, { color: colors.primary }]}>关闭</Text>
                </TouchableOpacity>
              </View>

              {selected && (
                <>
                  <Text style={[typo.label, { marginTop: spacing.lg, marginBottom: spacing.xs }]}>事件描述</Text>
                  <Card variant="outlined">
                    <Text style={typo.body}>{selected.description}</Text>
                  </Card>

                  <View style={[globalStyles.spaceBetween, { marginTop: spacing.lg }]}>
                    <Text style={typo.label}>你的信息</Text>
                    <Text style={typo.body}>
                      {selected.self_mbti || '-'} / {selected.self_zodiac || '-'} / {selected.self_gender || '-'}
                    </Text>
                  </View>
                  <View style={[globalStyles.spaceBetween, { marginTop: spacing.sm }]}>
                    <Text style={typo.label}>对方信息</Text>
                    <Text style={typo.body}>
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
  const typo = createTypography(colors);
  return (
    <Card accentColor={color} variant="elevated" style={{ marginTop: spacing.lg }}>
      <View style={[globalStyles.row, { alignItems: 'center', marginBottom: spacing.sm }]}>
        {iconName ? (
          <Icon
            name={iconName}
            size={18}
            color={color}
            library={iconName === 'target' ? 'MaterialCommunityIcons' : undefined}
            style={{ marginRight: 6 }}
          />
        ) : null}
        <Text style={typo.cardTitle}>{title}</Text>
      </View>
      <Text style={typo.body}>{content}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { padding: spacing.xl, paddingTop: HEADER_TOP },
  list: { padding: spacing.xl, paddingTop: 0 },
  cardRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  deleteBtn: { padding: spacing.md, marginLeft: spacing.sm },
  tag: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
  tagText: { fontSize: 11, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  modal: { flex: 1, marginTop: 80, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  modalContent: { padding: spacing.xl, paddingBottom: 60 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
});
