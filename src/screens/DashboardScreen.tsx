import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useColors, spacing, radius, shadows, HEADER_TOP } from '../theme';
import { Ionicons, MaterialCommunityIcons } from '../utils/icons';
import * as api from '../services/api';
import { showConfirm } from '../utils/confirm';
import { AnimatedPressable, FadeInView, SkeletonCard, SkeletonParagraph, SwipeableRow } from '../components';

// ===== Types =====
interface DashboardData {
  health_score: number;
  total_conflicts: number;
  this_week: number;
  this_month: number;
  top_tags: Array<{ tag: string; count: number }>;
  repeated_patterns: Array<{ tag: string; count: number }>;
  latest_analysis: any;
}

const TAG_COLORS: Record<string, string> = {
  '沟通方式': '#E8735A', '安全感': '#8B6B9D', '被忽视': '#E85A5A',
  '情绪价值': '#FF6B8A', '独立性': '#6BB5B5', '信任': '#6BBF75',
  '期待落差': '#FFB347', '表达方式': '#E8735A', '尊重': '#6BB5B5',
  '关心': '#6BBF75', '理解': '#8B6B9D', '陪伴': '#6BB5B5',
  '金钱观': '#E8735A', '家庭观念': '#FFB347', '生活习惯': '#6BB5B5',
  '未来规划': '#8B6B9D', '付出感': '#FF6B8A',
};

// ======================================================================
// Circular Progress
// ======================================================================

function CircularProgress({ score, size = 150, strokeWidth = 14, colors }: {
  score: number; size?: number; strokeWidth?: number; colors: any;
}) {
  const clamped = Math.min(100, Math.max(0, score));
  const r = size / 2;
  const arcColor = clamped > 70 ? colors.success : clamped >= 40 ? colors.warning : colors.error;
  const pct = clamped / 100;
  const rightDeg = 180 - Math.min(pct, 0.5) * 360;
  const leftDeg = 180 - Math.max(0, pct - 0.5) * 360;

  return (
    <View style={[circStyles.wrapper, { width: size, height: size }]}>
      <View style={[circStyles.track, { width: size, height: size, borderRadius: r, borderWidth: strokeWidth, borderColor: colors.divider }]} />
      <View style={[circStyles.clip, { top: 0, left: r, width: r, height: size }]}>
        <View style={[circStyles.inner, { width: size, height: size, borderRadius: r, borderWidth: strokeWidth, borderColor: arcColor, top: 0, left: -r, transform: [{ rotate: `${rightDeg}deg` }] }]} />
      </View>
      <View style={[circStyles.clip, { top: 0, left: 0, width: r, height: size }]}>
        <View style={[circStyles.inner, { width: size, height: size, borderRadius: r, borderWidth: strokeWidth, borderColor: arcColor, top: 0, left: 0, transform: [{ rotate: `${leftDeg}deg` }] }]} />
      </View>
      <View style={[circStyles.center, { top: strokeWidth * 1.6, left: strokeWidth * 1.6, width: size - strokeWidth * 3.2, height: size - strokeWidth * 3.2, borderRadius: r - strokeWidth * 1.6, backgroundColor: colors.card }]}>
        <Text style={[circStyles.scoreNum, { color: arcColor }]}>{clamped}</Text>
        <Text style={[circStyles.scoreUnit, { color: colors.textSecondary }]}>分</Text>
      </View>
    </View>
  );
}

const circStyles = StyleSheet.create({
  wrapper: { position: 'relative' },
  track: { position: 'absolute' },
  clip: { position: 'absolute', overflow: 'hidden' },
  inner: { position: 'absolute' },
  center: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  scoreNum: { fontSize: 36, fontWeight: '700' },
  scoreUnit: { fontSize: 12, marginTop: 2 },
});

// ======================================================================
// Stat Card
// ======================================================================

function StatCard({ iconName, label, value, colors }: { iconName: string; label: string; value: number; colors: any }) {
  return (
    <View style={[statStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Ionicons name={iconName as any} size={22} color={colors.primary} style={{ marginBottom: spacing.sm }} />
      <Text style={[statStyles.value, { color: colors.textPrimary }]}>{value}</Text>
      <Text style={[statStyles.label, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: { flex: 1, borderRadius: 16, padding: spacing.lg, alignItems: 'center', borderWidth: 1, ...shadows.sm },
  value: { fontSize: 28, fontWeight: '700' },
  label: { fontSize: 12, marginTop: spacing.xs },
});

// ======================================================================
// Tag Bar
// ======================================================================

function getTagColor(tag: string, index: number): string {
  const fallbackColors = ['#E8735A', '#8B6B9D', '#6BB5B5', '#FF6B8A', '#FFB347', '#6BBF75', '#E85A5A'];
  return TAG_COLORS[tag] || fallbackColors[index % fallbackColors.length];
}

function TagBar({ tag, count, maxCount, index, colors }: {
  tag: string; count: number; maxCount: number; index: number; colors: any;
}) {
  const barColor = getTagColor(tag, index);
  const widthPct = maxCount > 0 ? (count / maxCount) * 100 : 0;

  return (
    <View style={tagBarStyles.row}>
      <View style={tagBarStyles.labelArea}>
        <View style={[tagBarStyles.dot, { backgroundColor: barColor }]} />
        <Text style={[tagBarStyles.tagName, { color: colors.textPrimary }]} numberOfLines={1}>{tag}</Text>
      </View>
      <View style={[tagBarStyles.track, { backgroundColor: colors.bgSecondary }]}>
        <View style={[tagBarStyles.fill, { width: `${Math.max(widthPct, 3)}%` as any, backgroundColor: barColor }]} />
      </View>
      <Text style={[tagBarStyles.count, { color: colors.textSecondary }]}>{count}次</Text>
    </View>
  );
}

const tagBarStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  labelArea: { flexDirection: 'row', alignItems: 'center', width: 72, marginRight: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: spacing.xs },
  tagName: { fontSize: 13, flexShrink: 1 },
  track: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden', marginRight: spacing.sm },
  fill: { height: '100%', borderRadius: 4 },
  count: { fontSize: 12, fontWeight: '600', width: 32, textAlign: 'right' },
});

// ======================================================================
// Repeated-Pattern Warning
// ======================================================================

function PatternWarning({ tag, count, colors }: { tag: string; count: number; colors: any }) {
  return (
    <View style={[patternStyles.card, { borderLeftColor: colors.warning }]}>
      <Ionicons name="warning-outline" size={16} color={colors.warning} style={{ marginRight: spacing.sm, marginTop: 2 }} />
      <Text style={[patternStyles.text, { color: colors.textPrimary }]}>
        注意！你们在 <Text style={[patternStyles.highlight, { color: colors.warning }]}>{tag}</Text> 问题上反复踩雷 ({count}次)
      </Text>
    </View>
  );
}

const patternStyles = StyleSheet.create({
  card: { backgroundColor: '#FFF3E0', borderRadius: 12, padding: spacing.lg, marginBottom: spacing.md, flexDirection: 'row', alignItems: 'flex-start', borderLeftWidth: 1 },
  text: { fontSize: 14, lineHeight: 24, flex: 1 },
  highlight: { fontWeight: '700' },
});

// ======================================================================
// Section Divider
// ======================================================================

function SectionDivider({ label, colors }: { label: string; colors: any }) {
  return (
    <View style={hStyles.divider}>
      <View style={[hStyles.dividerLine, { backgroundColor: colors.divider }]} />
      <Text style={[hStyles.dividerLabel, { color: colors.textLight }]}>{label}</Text>
    </View>
  );
}

const hStyles = StyleSheet.create({
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md, marginTop: spacing.md },
  dividerLine: { flex: 1, height: 1 },
  dividerLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 0.5 },
});

// ======================================================================
// Main Dashboard Screen
// ======================================================================

export default function DashboardScreen() {
  const colors = useColors();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [nextAnniversary, setNextAnniversary] = useState<any>(null);

  const [generating, setGenerating] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [showReport, setShowReport] = useState(false);
  const [showLatest, setShowLatest] = useState(true);

  const handleDeleteLatest = () => {
    showConfirm('删除分析', '确定要隐藏这条最近分析吗？如需彻底删除请到雷区记录中操作', '隐藏', () => {
      setShowLatest(false);
    });
  };

  const hasToken = !!api.getToken();

  const fetchDashboard = useCallback(async (isRefresh = false) => {
    if (!api.getToken()) { setLoading(false); setRefreshing(false); return; }
    try {
      if (isRefresh) setRefreshing(true); else setLoading(true);
      setError('');
      const result = await api.reports.dashboard();
      setData(result);
    } catch (e: any) {
      console.log('Dashboard fetch failed:', e.message);
      setError(e.message || '加载失败');
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
    api.anniversaries.next().then(setNextAnniversary).catch(() => {});
  }, [fetchDashboard]);

  useEffect(() => {
    if (hasToken) {
      api.reports.weekly().then((r) => {
        if (r && (r.summary || r.content || r.report)) { setReport(r); }
      }).catch(() => {});
    }
  }, [hasToken]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const r = await api.reports.generateReport();
      setReport(r); setShowReport(true);
    } catch (_e: any) {
      try {
        const existing = await api.reports.weekly();
        if (existing && (existing.summary || existing.content || existing.report)) { setReport(existing); setShowReport(true); }
      } catch (__e: any) {
        setError('生成报告失败，请稍后重试');
      }
    } finally {
      setGenerating(false);
    }
  };

  const getReportText = (): string | null => {
    if (!report) return null;
    return report.summary || report.content || report.report || (typeof report === 'string' ? report : null);
  };
  const reportText = getReportText();

  if (!hasToken) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bgSecondary }]}>
        <Ionicons name="lock-closed-outline" size={48} color={colors.textLight} style={{ marginBottom: spacing.lg }} />
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>请先登录</Text>
        <Text style={[styles.emptySub, { color: colors.textSecondary }]}>登录后查看关系仪表盘数据</Text>
      </View>
    );
  }

  if (loading && !data) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bgSecondary }]}>
        <SkeletonCard height={200} style={{ marginBottom: spacing.xl }} />
        <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xl }}>
          {[1, 2, 3].map(i => (
            <View key={i} style={{ flex: 1 }}>
              <SkeletonCard height={90} />
            </View>
          ))}
        </View>
        <SkeletonParagraph lines={4} lineHeight={14} gap={10} />
      </View>
    );
  }

  if (error && !data) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bgSecondary }]}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} style={{ marginBottom: spacing.lg }} />
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>加载失败</Text>
        <Text style={[styles.emptySub, { color: colors.textSecondary }]}>{error}</Text>
        <TouchableOpacity style={[styles.retryBtn, { backgroundColor: colors.primary }]} onPress={() => fetchDashboard()} accessibilityLabel="重新加载">
          <Text style={styles.retryBtnText}>重试</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!data) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bgSecondary }]}>
        <Ionicons name="bar-chart-outline" size={48} color={colors.textLight} style={{ marginBottom: spacing.lg }} />
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>暂无数据</Text>
        <Text style={[styles.emptySub, { color: colors.textSecondary }]}>完成冲突分析后，数据会出现在这里</Text>
      </View>
    );
  }

  const maxTagCount = Math.max(...data.top_tags.map((t) => t.count), 1);
  const repeatedPatterns = data.repeated_patterns?.filter((p) => p.count >= 2) ?? [];
  const hasLatest = data.latest_analysis && (data.latest_analysis.description || data.latest_analysis.root_cause);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bgSecondary }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchDashboard(true)} tintColor={colors.primary} />}
    >
      {/* Header */}
      <FadeInView>
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <Ionicons name="bar-chart-outline" size={28} color={colors.textPrimary} />
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>关系仪表盘</Text>
          </View>
          <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
            你们已累计记录了 <Text style={[styles.headerHighlight, { color: colors.primary }]}>{data.total_conflicts}</Text> 次冲突分析
          </Text>
        </View>
      </FadeInView>

      {/* Health Score Card */}
      <FadeInView delay={100}>
        <View style={[styles.healthCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.healthLabel, { color: colors.textPrimary }]}>关系健康度</Text>
          <View style={styles.healthRingArea}>
            <CircularProgress score={data.health_score} colors={colors} />
          </View>
          <Text style={[styles.healthHint, { color: colors.textSecondary }]}>
            {data.health_score > 70 ? '关系状态良好，继续保持 💕' : data.health_score >= 40 ? '关系存在一定摩擦，多多沟通 🌱' : '关系需要关注，建议坦诚交流 ❤️'}
          </Text>
        </View>
      </FadeInView>

      {/* Stats Row */}
      <FadeInView delay={200}>
        <View style={styles.statsRow}>
          <StatCard iconName="calendar-outline" label="本周冲突" value={data.this_week} colors={colors} />
          <StatCard iconName="calendar-outline" label="本月冲突" value={data.this_month} colors={colors} />
          <StatCard iconName="clipboard-outline" label="总冲突" value={data.total_conflicts} colors={colors} />
        </View>
      </FadeInView>

      {/* Anniversary Card */}
      {nextAnniversary && (
        <FadeInView delay={300}>
          <TouchableOpacity style={[styles.anniversaryCard, { backgroundColor: colors.card, borderColor: colors.love + '30' }]} accessibilityLabel={`纪念日: ${nextAnniversary.name}`}>
            <View style={styles.anniversaryHeader}>
              <Ionicons name="heart" size={36} color={colors.love} />
              <View>
                <Text style={[styles.anniversaryName, { color: colors.textPrimary }]}>{nextAnniversary.name}</Text>
                <Text style={[styles.anniversarySince, { color: colors.textSecondary }]}>在一起 {nextAnniversary.days_since} 天</Text>
              </View>
            </View>
            {nextAnniversary.days_until === 0 ? (
              <View style={[styles.anniversaryToday, { backgroundColor: colors.love + '20' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                  <Ionicons name="gift-outline" size={22} color={colors.love} />
                  <Text style={[styles.anniversaryTodayText, { color: colors.love }]}>就是今天！</Text>
                </View>
              </View>
            ) : (
              <View style={styles.anniversaryCountdown}>
                <Text style={[styles.anniversaryNum, { color: colors.love }]}>{nextAnniversary.days_until}</Text>
                <Text style={[styles.anniversaryLabel, { color: colors.textSecondary }]}>天后</Text>
              </View>
            )}
          </TouchableOpacity>
        </FadeInView>
      )}

      {/* Divider: Overview → Analysis */}
      <FadeInView delay={340}>
        <SectionDivider label="概览" colors={colors} />
      </FadeInView>

      {/* Top Tags */}
      {data.top_tags.length > 0 && (
        <FadeInView delay={350}>
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>常见矛盾类型</Text>
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {data.top_tags.map((item, i) => (
                <TagBar key={item.tag} tag={item.tag} count={item.count} maxCount={maxTagCount} index={i} colors={colors} />
              ))}
            </View>
          </View>
        </FadeInView>
      )}

      {/* Repeated Patterns */}
      {repeatedPatterns.length > 0 && (
        <FadeInView delay={400}>
          <View style={styles.section}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.md }}>
              <Ionicons name="warning-outline" size={18} color={colors.warning} />
              <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginBottom: 0 }]}>反复踩雷提醒</Text>
            </View>
            {repeatedPatterns.map((item) => (
              <PatternWarning key={item.tag} tag={item.tag} count={item.count} colors={colors} />
            ))}
          </View>
        </FadeInView>
      )}

      {/* Divider: Analysis → Weekly */}
      <FadeInView delay={440}>
        <SectionDivider label="每周报告" colors={colors} />
      </FadeInView>

      {/* Weekly Report */}
      <FadeInView delay={450}>
        <View style={styles.section}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.md }}>
            <Ionicons name="document-text-outline" size={18} color={colors.textPrimary} />
            <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginBottom: 0 }]}>周报</Text>
          </View>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {!report ? (
              <>
                <Text style={[styles.reportDesc, { color: colors.textSecondary }]}>生成本周关系报告，查看 AI 对你们关系的整体分析和建议</Text>
                <AnimatedPressable style={[styles.reportBtn, { backgroundColor: colors.secondary }, generating && styles.reportBtnDisabled]} onPress={handleGenerate} disabled={generating} pressScale={0.97} accessibilityLabel="生成本周报告">
                  {generating ? (
                    <View style={styles.reportBtnInner}>
                      <ActivityIndicator size="small" color={colors.textWhite} />
                      <Text style={styles.reportBtnText}>{'  生成中…'}</Text>
                    </View>
                  ) : (
                    <Text style={styles.reportBtnText}>生成本周报告</Text>
                  )}
                </AnimatedPressable>
              </>
            ) : (
              <>
                <TouchableOpacity style={styles.reportToggle} onPress={() => setShowReport(!showReport)} accessibilityLabel={showReport ? '收起报告' : '展开报告'}>
                  <Text style={[styles.reportToggleTitle, { color: colors.textPrimary }]}>{showReport ? '▼' : '▶'} {report.title || '本周关系报告'}</Text>
                  {report.created_at && <Text style={[styles.reportToggleDate, { color: colors.textLight }]}>{new Date(report.created_at).toLocaleDateString('zh-CN')}</Text>}
                </TouchableOpacity>
                {showReport && (
                  <View style={[styles.reportBody, { borderTopColor: colors.divider }]}>
                    {reportText ? <Text style={[styles.reportText, { color: colors.textPrimary }]}>{reportText}</Text> : <Text style={[styles.reportEmpty, { color: colors.textLight }]}>暂无报告内容，请尝试重新生成</Text>}
                    <AnimatedPressable style={styles.reportRegen} onPress={handleGenerate} disabled={generating} pressScale={0.95} accessibilityLabel="重新生成报告">
                      {generating ? <ActivityIndicator size="small" color={colors.secondary} /> : <Text style={[styles.reportRegenText, { color: colors.secondary }]}>重新生成</Text>}
                    </AnimatedPressable>
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      </FadeInView>

      {/* Latest Analysis */}
      {hasLatest && (
        <FadeInView delay={500}>
          <View style={styles.section}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.md }}>
              <MaterialCommunityIcons name="pin" size={18} color={colors.textPrimary} />
              <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginBottom: 0 }]}>最近分析</Text>
            </View>
            {showLatest ? (
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <SwipeableRow onDelete={handleDeleteLatest}>
                  <View>
                    {data.latest_analysis.description && (
                      <Text style={[styles.latestDesc, { color: colors.textPrimary }]} numberOfLines={3}>{data.latest_analysis.description}</Text>
                    )}
                    {data.latest_analysis.root_cause && (
                      <Text style={[styles.latestPreview, { color: colors.textSecondary }]} numberOfLines={3}>{data.latest_analysis.root_cause}</Text>
                    )}
                    {data.latest_analysis.tags?.length > 0 && (
                      <View style={styles.latestTags}>
                        {data.latest_analysis.tags.slice(0, 4).map((tag: string, idx: number) => (
                          <View key={`tag-${idx}-${tag}`} style={[styles.latestTag, { backgroundColor: getTagColor(tag, idx) + '20' }]}>
                            <Text style={[styles.latestTagText, { color: getTagColor(tag, idx) }]}>{tag}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                    {data.latest_analysis.created_at && (
                      <Text style={[styles.latestDate, { color: colors.textLight }]}>
                        {new Date(data.latest_analysis.created_at).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    )}
                  </View>
                </SwipeableRow>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.undoCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => setShowLatest(true)}
                activeOpacity={0.7}
              >
                <Ionicons name="refresh-outline" size={18} color={colors.primary} style={{ marginRight: spacing.sm }} />
                <Text style={[styles.undoText, { color: colors.primary }]}>已隐藏，点击恢复</Text>
              </TouchableOpacity>
            )}
          </View>
        </FadeInView>
      )}

      {error ? (
        <View style={[styles.errorBanner, { backgroundColor: colors.primaryLight }]}>
          <Text style={[styles.errorBannerText, { color: colors.primary }]}>{error}</Text>
        </View>
      ) : null}

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

// ======================================================================
// STYLES
// ======================================================================

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.xl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  emptyTitle: { fontSize: 20, fontWeight: '700', marginBottom: spacing.sm },
  emptySub: { fontSize: 15, textAlign: 'center', lineHeight: 24 },
  loadingText: { fontSize: 14, marginTop: spacing.md },
  retryBtn: { marginTop: spacing.xl, paddingHorizontal: spacing.xxl, paddingVertical: spacing.md, borderRadius: radius.full },
  retryBtnText: { fontSize: 16, fontWeight: '600', color: '#fff' },
  header: { paddingTop: HEADER_TOP, paddingBottom: spacing.xl },
  headerTitle: { fontSize: 28, fontWeight: '700' },
  headerSub: { fontSize: 15, marginTop: spacing.xs, lineHeight: 24 },
  headerHighlight: { fontWeight: '700' },
  healthCard: { borderRadius: 16, padding: spacing.xl, alignItems: 'center', marginBottom: spacing.xl, borderWidth: 1, ...shadows.md },
  healthLabel: { fontSize: 17, fontWeight: '600', marginBottom: spacing.lg },
  healthRingArea: { alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  healthHint: { fontSize: 14, fontWeight: '500', textAlign: 'center', lineHeight: 22, marginTop: spacing.sm },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xl },
  anniversaryCard: { borderRadius: 16, padding: spacing.xl, marginBottom: spacing.xl, borderWidth: 1, ...shadows.md },
  anniversaryHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  anniversaryEmoji: { fontSize: 36 },
  anniversaryName: { fontSize: 20, fontWeight: '700' },
  anniversarySince: { fontSize: 14, marginTop: 2 },
  anniversaryToday: { padding: spacing.md, borderRadius: 12, alignItems: 'center' },
  anniversaryTodayText: { fontSize: 20, fontWeight: '700' },
  anniversaryCountdown: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: spacing.xs },
  anniversaryNum: { fontSize: 48, fontWeight: '700' },
  anniversaryLabel: { fontSize: 16 },
  section: { marginBottom: spacing.xl },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: spacing.md },
  card: { borderRadius: 16, padding: spacing.xl, borderWidth: 1, ...shadows.sm },
  reportDesc: { fontSize: 14, lineHeight: 24, marginBottom: spacing.lg },
  reportBtn: { borderRadius: 12, paddingVertical: spacing.md, alignItems: 'center', ...shadows.sm },
  reportBtnDisabled: { opacity: 0.6 },
  reportBtnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  reportBtnText: { fontSize: 16, fontWeight: '600', color: '#fff' },
  reportToggle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reportToggleTitle: { fontSize: 16, fontWeight: '600', flex: 1 },
  reportToggleDate: { fontSize: 12 },
  reportBody: { marginTop: spacing.lg, borderTopWidth: 1, paddingTop: spacing.lg },
  reportText: { fontSize: 14, lineHeight: 24 },
  reportEmpty: { fontSize: 14, fontStyle: 'italic' },
  reportRegen: { marginTop: spacing.lg, alignSelf: 'flex-end' },
  reportRegenText: { fontSize: 14, fontWeight: '600' },
  latestDesc: { fontSize: 14, lineHeight: 22, marginBottom: spacing.md },
  latestPreview: { fontSize: 14, lineHeight: 22, marginBottom: spacing.md, fontStyle: 'italic' },
  latestTags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.sm },
  latestTag: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
  latestTagText: { fontSize: 11, fontWeight: '600' },
  latestDate: { fontSize: 12, marginTop: spacing.xs },
  errorBanner: { borderRadius: 12, padding: spacing.md, marginBottom: spacing.lg },
  errorBannerText: { fontSize: 13, textAlign: 'center' },
  undoCard: { borderRadius: 16, padding: spacing.lg, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  undoText: { fontSize: 14, fontWeight: '600' },
});
