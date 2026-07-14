import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useColors, spacing, radius, shadows, HEADER_TOP, createTypography } from '../theme';
import { Icon } from '../utils/icons';
import * as api from '../services/api';
import { showConfirm } from '../utils/confirm';
import { AnimatedPressable, FadeInView, SkeletonCard, SkeletonParagraph, SwipeableRow, Card, EmptyState, ErrorState, Button, Badge } from '../components';
import { globalStyles } from '../theme/globalStyles';
import { TAG_COLORS, TAG_BAR_COLORS } from '../constants';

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

// ======================================================================
// Circular Progress
// ======================================================================

function CircularProgress({ score, size = 150, strokeWidth = 14, colors, typo }: {
  score: number; size?: number; strokeWidth?: number; colors: any; typo: any;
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
        <Text style={[typo.displayLarge, { color: arcColor }]}>{clamped}</Text>
        <Text style={{ fontSize: 12, marginTop: 2, color: colors.textSecondary }}>分</Text>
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
});

// ======================================================================
// Stat Card
// ======================================================================

function StatCard({ iconName, label, value, colors, typo }: { iconName: string; label: string; value: number; colors: any; typo: any }) {
  return (
    <Card variant="elevated" style={{ flex: 1, alignItems: 'center' }}>
      <Icon name={iconName} size={22} color={colors.primary} style={{ marginBottom: spacing.sm }} />
      <Text style={[statStyles.value, { color: colors.textPrimary }]}>{value}</Text>
      <Text style={[statStyles.label, { color: colors.textSecondary }]}>{label}</Text>
    </Card>
  );
}

const statStyles = StyleSheet.create({
  value: { fontSize: 28, fontWeight: '700' },
  label: { fontSize: 12, marginTop: spacing.xs },
});

// ======================================================================
// Tag Bar
// ======================================================================

function getTagColor(tag: string, index: number): string {
  return TAG_COLORS[tag] || TAG_BAR_COLORS[index % TAG_BAR_COLORS.length];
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
    <Card variant="outlined" accentColor={colors.warning} style={{ marginBottom: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <Icon name="warning-outline" size={16} color={colors.warning} style={{ marginRight: spacing.sm, marginTop: 2 }} />
        <Text style={[patternStyles.text, { color: colors.textPrimary }]}>
          注意！你们在 <Text style={[patternStyles.highlight, { color: colors.warning }]}>{tag}</Text> 问题上反复踩雷 ({count}次)
        </Text>
      </View>
    </Card>
  );
}

const patternStyles = StyleSheet.create({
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
  const typo = createTypography(colors);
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
        <EmptyState
          icon="lock-closed-outline"
          title="请先登录"
          description="登录后查看关系仪表盘数据"
        />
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
        <ErrorState message={error} onRetry={() => fetchDashboard()} />
      </View>
    );
  }

  if (!data) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bgSecondary }]}>
        <EmptyState
          icon="bar-chart-outline"
          title="暂无数据"
          description="完成冲突分析后，数据会出现在这里"
        />
      </View>
    );
  }

  const maxTagCount = Math.max(...data.top_tags.map((t) => t.count), 1);
  const repeatedPatterns = data.repeated_patterns?.filter((p) => p.count >= 2) ?? [];
  const hasLatest = data.latest_analysis && (data.latest_analysis.description || data.latest_analysis.root_cause);

  return (
    <ScrollView
      style={[globalStyles.fill, { backgroundColor: colors.bgSecondary }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchDashboard(true)} tintColor={colors.primary} />}
    >
      {/* Header */}
      <FadeInView>
        <View style={styles.header}>
          <View style={globalStyles.centerRow}>
            <Icon name="bar-chart-outline" size={28} color={colors.textPrimary} />
            <Text style={[typo.heroTitle, { marginLeft: spacing.sm }]}>关系仪表盘</Text>
          </View>
          <Text style={[typo.heroSubtitle, { marginTop: spacing.xs }]}>
            你们已累计记录了 <Text style={[styles.headerHighlight, { color: colors.primary }]}>{data.total_conflicts}</Text> 次冲突分析
          </Text>
        </View>
      </FadeInView>

      {/* Health Score Card */}
      <FadeInView delay={100}>
        <Card variant="elevated" style={{ alignItems: 'center', marginBottom: spacing.xl, ...shadows.md }}>
          <Text style={[typo.cardTitle, { marginBottom: spacing.lg }]}>关系健康度</Text>
          <View style={styles.healthRingArea}>
            <CircularProgress score={data.health_score} colors={colors} typo={typo} />
          </View>
          <Text style={[typo.bodySecondary, { textAlign: 'center', lineHeight: 22, marginTop: spacing.sm }]}>
            {data.health_score > 70 ? '关系状态良好，继续保持 💕' : data.health_score >= 40 ? '关系存在一定摩擦，多多沟通 🌱' : '关系需要关注，建议坦诚交流 ❤️'}
          </Text>
        </Card>
      </FadeInView>

      {/* Stats Row */}
      <FadeInView delay={200}>
        <View style={styles.statsRow}>
          <StatCard iconName="calendar-outline" label="本周冲突" value={data.this_week} colors={colors} typo={typo} />
          <StatCard iconName="calendar-outline" label="本月冲突" value={data.this_month} colors={colors} typo={typo} />
          <StatCard iconName="clipboard-outline" label="总冲突" value={data.total_conflicts} colors={colors} typo={typo} />
        </View>
      </FadeInView>

      {/* Anniversary Card */}
      {nextAnniversary && (
        <FadeInView delay={300}>
          <TouchableOpacity style={[styles.anniversaryCard, { backgroundColor: colors.card, borderColor: colors.love + '30' }]} accessibilityLabel={`纪念日: ${nextAnniversary.name}`}>
            <View style={styles.anniversaryHeader}>
              <Icon name="heart" size={36} color={colors.love} />
              <View>
                <Text style={[typo.cardTitle]}>{nextAnniversary.name}</Text>
                <Text style={[typo.bodySecondary, { marginTop: 2 }]}>在一起 {nextAnniversary.days_since} 天</Text>
              </View>
            </View>
            {nextAnniversary.days_until === 0 ? (
              <View style={[styles.anniversaryToday, { backgroundColor: colors.love + '20' }]}>
                <View style={globalStyles.centerRow}>
                  <Icon name="gift-outline" size={22} color={colors.love} style={{ marginRight: spacing.xs }} />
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
            <Text style={[typo.sectionTitle, { marginBottom: spacing.md }]}>常见矛盾类型</Text>
            <Card variant="outlined">
              {data.top_tags.map((item, i) => (
                <TagBar key={item.tag} tag={item.tag} count={item.count} maxCount={maxTagCount} index={i} colors={colors} />
              ))}
            </Card>
          </View>
        </FadeInView>
      )}

      {/* Repeated Patterns */}
      {repeatedPatterns.length > 0 && (
        <FadeInView delay={400}>
          <View style={styles.section}>
            <View style={[globalStyles.centerRow, { marginBottom: spacing.md }]}>
              <Icon name="warning-outline" size={18} color={colors.warning} style={{ marginRight: spacing.xs }} />
              <Text style={[typo.sectionTitle, { marginBottom: 0 }]}>反复踩雷提醒</Text>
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
          <View style={[globalStyles.centerRow, { marginBottom: spacing.md }]}>
            <Icon name="document-text-outline" size={18} color={colors.textPrimary} style={{ marginRight: spacing.xs }} />
            <Text style={[typo.sectionTitle, { marginBottom: 0 }]}>周报</Text>
          </View>
          <Card variant="outlined">
            {!report ? (
              <>
                <Text style={[typo.bodySecondary, { marginBottom: spacing.lg }]}>生成本周关系报告，查看 AI 对你们关系的整体分析和建议</Text>
                <Button title={generating ? '生成中…' : '生成本周报告'} onPress={handleGenerate} loading={generating} />
              </>
            ) : (
              <>
                <TouchableOpacity style={reportToggleStyles.row} onPress={() => setShowReport(!showReport)} accessibilityLabel={showReport ? '收起报告' : '展开报告'}>
                  <Text style={[typo.cardTitle, globalStyles.fill] as any}>{showReport ? '▼' : '▶'} {report.title || '本周关系报告'}</Text>
                  {report.created_at && <Text style={[typo.caption]}>{new Date(report.created_at).toLocaleDateString('zh-CN')}</Text>}
                </TouchableOpacity>
                {showReport && (
                  <View style={[styles.reportBody, { borderTopColor: colors.divider }]}>
                    {reportText ? (
                      <Text style={[typo.body, { lineHeight: 24 }]}>{reportText}</Text>
                    ) : (
                      <Text style={[typo.caption, { fontStyle: 'italic' }]}>暂无报告内容，请尝试重新生成</Text>
                    )}
                    <Button title="重新生成" variant="ghost" onPress={handleGenerate} loading={generating} style={{ alignSelf: 'flex-end', marginTop: spacing.lg }} />
                  </View>
                )}
              </>
            )}
          </Card>
        </View>
      </FadeInView>

      {/* Latest Analysis */}
      {hasLatest && (
        <FadeInView delay={500}>
          <View style={styles.section}>
            <View style={[globalStyles.centerRow, { marginBottom: spacing.md }]}>
              <Icon name="pin" library="MaterialCommunityIcons" size={18} color={colors.textPrimary} style={{ marginRight: spacing.xs }} />
              <Text style={[typo.sectionTitle, { marginBottom: 0 }]}>最近分析</Text>
            </View>
            {showLatest ? (
              <Card variant="outlined">
                <SwipeableRow onDelete={handleDeleteLatest}>
                  <View>
                    {data.latest_analysis.description && (
                      <Text style={[styles.latestDesc, { color: colors.textPrimary }]} numberOfLines={3}>{data.latest_analysis.description}</Text>
                    )}
                    {data.latest_analysis.root_cause && (
                      <Text style={[styles.latestPreview, { color: colors.textSecondary }]} numberOfLines={3}>{data.latest_analysis.root_cause}</Text>
                    )}
                    {data.latest_analysis.tags?.length > 0 && (
                      <View style={[globalStyles.row, globalStyles.wrap, { gap: spacing.xs, marginBottom: spacing.sm }]}>
                        {data.latest_analysis.tags.slice(0, 4).map((tag: string, idx: number) => (
                          <View key={`tag-${idx}-${tag}`} style={[styles.latestTag, { backgroundColor: getTagColor(tag, idx) + '20' }]}>
                            <Text style={[styles.latestTagText, { color: getTagColor(tag, idx) }]}>{tag}</Text>
                          </View>
                        ))}
                      </View>
                    )}
                    {data.latest_analysis.created_at && (
                      <Text style={[typo.caption, { marginTop: spacing.xs }]}>
                        {new Date(data.latest_analysis.created_at).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </Text>
                    )}
                  </View>
                </SwipeableRow>
              </Card>
            ) : (
              <TouchableOpacity
                style={[styles.undoCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => setShowLatest(true)}
                activeOpacity={0.7}
              >
                <Icon name="refresh-outline" size={18} color={colors.primary} style={{ marginRight: spacing.sm }} />
                <Text style={[styles.undoText, { color: colors.primary }]}>已隐藏，点击恢复</Text>
              </TouchableOpacity>
            )}
          </View>
        </FadeInView>
      )}

      {error ? (
        <View style={[styles.errorBanner, { backgroundColor: colors.primaryLight }]}>
          <Text style={[typo.label, { color: colors.primary, textAlign: 'center' }]}>{error}</Text>
        </View>
      ) : null}

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

// ======================================================================
// STYLES
// ======================================================================

const reportToggleStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});

const styles = StyleSheet.create({
  content: { padding: spacing.xl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  header: { paddingTop: HEADER_TOP, paddingBottom: spacing.xl },
  headerHighlight: { fontWeight: '700' },
  healthRingArea: { alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xl },
  anniversaryCard: { borderRadius: 16, padding: spacing.xl, marginBottom: spacing.xl, borderWidth: 1, ...shadows.md },
  anniversaryHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  anniversaryToday: { padding: spacing.md, borderRadius: 12, alignItems: 'center' },
  anniversaryTodayText: { fontSize: 20, fontWeight: '700' },
  anniversaryCountdown: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: spacing.xs },
  anniversaryNum: { fontSize: 48, fontWeight: '700' },
  anniversaryLabel: { fontSize: 16 },
  section: { marginBottom: spacing.xl },
  reportBody: { marginTop: spacing.lg, borderTopWidth: 1, paddingTop: spacing.lg },
  latestDesc: { fontSize: 14, lineHeight: 22, marginBottom: spacing.md },
  latestPreview: { fontSize: 14, lineHeight: 22, marginBottom: spacing.md, fontStyle: 'italic' },
  latestTag: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
  latestTagText: { fontSize: 11, fontWeight: '600' },
  errorBanner: { borderRadius: 12, padding: spacing.md, marginBottom: spacing.lg },
  undoCard: { borderRadius: 16, padding: spacing.lg, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  undoText: { fontSize: 14, fontWeight: '600' },
});
