import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, FlatList, StyleSheet,
  ActivityIndicator, RefreshControl, Modal, TextInput, ScrollView,
} from 'react-native';
import { useColors, spacing, radius, shadows } from '../theme';
import { formatDate } from '../utils/date';
import * as api from '../services/api';
import { showConfirm } from '../utils/confirm';
import {
  ICON_EXPENSE_WALLET, ICON_EXPENSE_CHECK, ICON_EXPENSE_EMPTY, ICON_EXPENSE_LOCK,
  EXPENSE_CATEGORY_ICONS, AppIcon, CategoryIcon,
} from '../utils/icons';
import { SwipeableRow } from '../components/SwipeableRow';

const CATEGORIES = ['餐饮', '购物', '交通', '娱乐', '住宿', '其他'];

const now = new Date();
const CURRENT_MONTH = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

type SplitMode = 'full' | 'aa' | 'custom';

const SPLIT_OPTIONS: { key: SplitMode; label: string }[] = [
  { key: 'full', label: '全额' },
  { key: 'aa', label: 'AA' },
  { key: 'custom', label: '自定义' },
];

export default function ExpenseScreen() {
  const colors = useColors();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('餐饮');
  const [formDate, setFormDate] = useState(now.toISOString().split('T')[0]);
  const [formVisible, setFormVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  const [splitMode, setSplitMode] = useState<SplitMode>('full');
  const [totalAmount, setTotalAmount] = useState('');
  const [myShare, setMyShare] = useState('');
  const [partnerShare, setPartnerShare] = useState('');

  const fetchData = useCallback(async (isRefresh = false) => {
    if (!api.getToken()) { setLoading(false); return; }
    try {
      if (isRefresh) setRefreshing(true); else setLoading(true);
      const [list, sum] = await Promise.all([
        api.expenses.list(activeCategory || undefined, CURRENT_MONTH),
        api.expenses.summary(CURRENT_MONTH),
      ]);
      setExpenses(list);
      setSummary(sum);
    } catch (e: any) { console.log('Expense fetch failed:', e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }, [activeCategory]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const resetForm = () => {
    setFormTitle(''); setFormCategory('餐饮'); setSplitMode('full');
    setTotalAmount(''); setMyShare(''); setPartnerShare('');
  };

  const handleAdd = async () => {
    if (!formTitle.trim() || !totalAmount) return;
    const total = parseFloat(totalAmount);
    if (isNaN(total) || total <= 0) return;

    let data: any = {
      title: formTitle.trim(),
      total_amount: total,
      split_mode: splitMode,
      category: formCategory,
      expense_date: formDate,
      partner_visible: formVisible,
    };

    if (splitMode === 'custom') {
      const my = parseFloat(myShare) || 0;
      const partner = parseFloat(partnerShare) || 0;
      if (Math.abs(my + partner - total) > 0.01) return;
      data.my_share = my;
      data.partner_share = partner;
    }

    setSaving(true);
    try {
      await api.expenses.create(data);
      setShowAddModal(false);
      resetForm();
      fetchData();
    } catch (e: any) { /* error */ }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    try { await api.expenses.delete(id); fetchData(); }
    catch (e: any) { /* error */ }
  };

  const confirmDelete = (item: any) => {
    showConfirm('确认删除', `确定要删除「${item.title}」吗？`, '删除', () => {
      handleDelete(item.id);
    });
  };

  const previewLines = () => {
    const total = parseFloat(totalAmount) || 0;
    if (splitMode === 'full') {
      return [`你支出 ¥${total.toFixed(2)}`];
    } else if (splitMode === 'aa') {
      const half = total / 2;
      return [`你承担 ¥${half.toFixed(2)}`, `对方承担 ¥${half.toFixed(2)}`];
    } else {
      const my = parseFloat(myShare) || 0;
      const partner = parseFloat(partnerShare) || 0;
      const lines = [`你承担 ¥${my.toFixed(2)}`, `对方承担 ¥${partner.toFixed(2)}`];
      if (Math.abs(my + partner - total) > 0.01) lines.push('⚠️ 分摊金额之和不等于总金额');
      return lines;
    }
  };

  const getSplitLabel = (item: any) => {
    if (item.split_mode === 'full') return '我付';
    if (item.split_mode === 'aa') return 'AA · 各半';
    return `自定义 · ${item.my_share}/${item.partner_share}`;
  };

  const renderExpense = ({ item }: { item: any }) => (
    <View style={[styles.expenseCard, { backgroundColor: colors.card }]}>
      <SwipeableRow onDelete={() => confirmDelete(item)}>
        <View style={styles.expenseRow}>
          <CategoryIcon category={item.category} size={28} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.expenseTitle, { color: colors.textPrimary }]}>{item.title}</Text>
            <Text style={[styles.expenseMeta, { color: colors.textLight }]}>{formatDate(item.expense_date)} · {item.category}</Text>
          </View>
          <View style={styles.expenseRight}>
            <Text style={[styles.expenseAmount, { color: colors.textPrimary }]}>¥{item.total_amount?.toFixed(2) || '0.00'}</Text>
            <View style={[styles.paidBadge, {
              backgroundColor: item.split_mode === 'full' ? colors.primaryLight :
                item.split_mode === 'aa' ? colors.calm + '30' : colors.secondaryLight,
            }]}>
              <Text style={[styles.paidText, {
                color: item.split_mode === 'full' ? colors.primary :
                  item.split_mode === 'aa' ? colors.calm : colors.secondary,
              }]}>
                {getSplitLabel(item)}
              </Text>
            </View>
          </View>
        </View>
      </SwipeableRow>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <AppIcon source={ICON_EXPENSE_WALLET} size={28} />
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>AA记账</Text>
        </View>
        <Text style={[styles.headerSub, { color: colors.textSecondary }]}>清清楚楚，明明白白</Text>
      </View>

      {summary && (
        <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>本月总支出</Text>
            <Text style={[styles.summaryTotal, { color: colors.textPrimary }]}>¥{summary.total_this_month.toFixed(2)}</Text>
          </View>
          <View style={styles.subSummary}>
            <Text style={[styles.subSummaryText, { color: colors.textSecondary }]}>我承担 · ¥{summary.my_total_share.toFixed(2)}</Text>
            <Text style={[styles.subSummaryText, { color: colors.textSecondary }]}>对方承担 · ¥{summary.partner_total_share.toFixed(2)}</Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.divider }]} />
          <View style={styles.settlementRow}>
            <AppIcon source={summary.settlement === 0 ? ICON_EXPENSE_CHECK : ICON_EXPENSE_CHECK} size={18} />
            <Text style={[styles.settlementLabel, { color: colors.textPrimary }]}> {summary.settlement_label}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing.sm }}>
            {summary.by_category.map((c: any) => (
              <View key={c.category} style={[styles.categoryChip, { backgroundColor: colors.bg }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <CategoryIcon category={c.category} size={16} />
                  <Text style={[styles.categoryChipText, { color: colors.textSecondary }]}>{c.category} ¥{c.total.toFixed(2)}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar}>
        <TouchableOpacity style={[styles.filterChip, { backgroundColor: colors.card, borderColor: colors.border }, !activeCategory && { backgroundColor: colors.primary, borderColor: colors.primary }]}
          onPress={() => setActiveCategory(null)}>
          <Text style={[styles.filterText, { color: colors.textSecondary }, !activeCategory && { color: '#fff', fontWeight: '600' }]}>全部</Text>
        </TouchableOpacity>
        {CATEGORIES.map(cat => (
          <TouchableOpacity key={cat}
            style={[styles.filterChip, { backgroundColor: colors.card, borderColor: colors.border }, activeCategory === cat && { backgroundColor: colors.primary, borderColor: colors.primary }]}
            onPress={() => setActiveCategory(activeCategory === cat ? null : cat)}>
            <Text style={[styles.filterText, { color: colors.textSecondary }, activeCategory === cat && { color: '#fff', fontWeight: '600' }]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={expenses}
        keyExtractor={item => item.id.toString()}
        renderItem={renderExpense}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchData(true)} tintColor={colors.primary} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={{ marginBottom: spacing.lg }}><AppIcon source={ICON_EXPENSE_EMPTY} size={48} /></View>
            <Text style={[styles.emptyText, { color: colors.textPrimary }]}>暂无记账记录</Text>
          </View>
        }
      />

      <TouchableOpacity style={[styles.fab, { backgroundColor: colors.primary }]} onPress={() => setShowAddModal(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={showAddModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalWrapper}>
            <View style={[styles.modalCard, { backgroundColor: colors.card }]}>

              <View style={styles.modalTitleRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                  <AppIcon source={ICON_EXPENSE_WALLET} size={22} />
                  <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>记一笔</Text>
                </View>
                <TouchableOpacity style={[styles.closeBtn, { backgroundColor: colors.bg }]} onPress={() => { setShowAddModal(false); resetForm(); }}>
                  <Text style={[styles.closeBtnText, { color: colors.textLight }]}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.visRow}>
                <TouchableOpacity style={[styles.visPill, { borderColor: colors.border, backgroundColor: colors.card }, formVisible && { backgroundColor: colors.success + '15', borderColor: colors.success }]}
                  onPress={() => setFormVisible(!formVisible)}>
                  <Text style={[styles.visPillText, { color: colors.textLight }, formVisible && { color: colors.success }]}>
                    {formVisible ? '伴侣可见' : '仅自己可见'}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>项目</Text>
              <TextInput style={[styles.underlineInput, { borderBottomColor: colors.divider, color: colors.textPrimary }]} placeholder="如：午餐、电影票" placeholderTextColor={colors.textLight}
                value={formTitle} onChangeText={setFormTitle} />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>分摊</Text>
              <View style={styles.splitRow}>
                {SPLIT_OPTIONS.map(opt => {
                  const isActive = splitMode === opt.key;
                  const pillColor = opt.key === 'full' ? colors.primary : opt.key === 'aa' ? colors.calm : colors.secondary;
                  return (
                    <TouchableOpacity key={opt.key}
                      style={[styles.splitPill, { borderColor: colors.divider, backgroundColor: colors.card }, isActive && { backgroundColor: pillColor }]}
                      onPress={() => setSplitMode(opt.key)}>
                      <Text style={[styles.splitPillText, isActive && { color: '#fff' }, !isActive && { color: pillColor }]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>金额</Text>
              <View style={[styles.amountCentered, { borderBottomColor: colors.divider }]}>
                <Text style={[styles.amountSymbol, { color: colors.textSecondary }]}>¥</Text>
                <TextInput style={[styles.amountInput, { color: colors.textPrimary }]}
                  placeholder="0.00" placeholderTextColor={colors.textLight}
                  keyboardType="decimal-pad"
                  value={totalAmount}
                  onChangeText={setTotalAmount}
                />
              </View>

              {splitMode === 'custom' && (
                <>
                  <View style={styles.customRow}>
                    <Text style={[styles.customLabel, { color: colors.textSecondary }]}>你承担</Text>
                    <View style={[styles.customInputWrap, { borderBottomColor: colors.divider }]}>
                      <Text style={[styles.customPrefix, { color: colors.textSecondary }]}>¥</Text>
                      <TextInput style={[styles.customInput, { color: colors.textPrimary }]} placeholder="0" placeholderTextColor={colors.textLight}
                        keyboardType="decimal-pad" value={myShare} onChangeText={setMyShare} />
                    </View>
                  </View>
                  <View style={styles.customRow}>
                    <Text style={[styles.customLabel, { color: colors.textSecondary }]}>对方承担</Text>
                    <View style={[styles.customInputWrap, { borderBottomColor: colors.divider }]}>
                      <Text style={[styles.customPrefix, { color: colors.textSecondary }]}>¥</Text>
                      <TextInput style={[styles.customInput, { color: colors.textPrimary }]} placeholder="0" placeholderTextColor={colors.textLight}
                        keyboardType="decimal-pad" value={partnerShare} onChangeText={setPartnerShare} />
                    </View>
                  </View>
                </>
              )}

              {totalAmount && parseFloat(totalAmount) > 0 && (
                <View style={[styles.previewBox, { backgroundColor: colors.bgSecondary }]}>
                  {previewLines().map((line, i) => (
                    <Text key={i} style={[styles.previewLine, { color: colors.textPrimary },
                      line.includes('⚠️') && { color: colors.warning },
                      (line.startsWith('你支出') || line.startsWith('你承担')) && { color: colors.primary },
                      line.startsWith('对方承担') && { color: colors.secondary },
                    ]}>{line}</Text>
                  ))}
                </View>
              )}

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>分类</Text>
              <View style={styles.catRow}>
                {CATEGORIES.map(cat => {
                  const active = formCategory === cat;
                  return (
                    <TouchableOpacity key={cat}
                      style={[styles.catPill, { backgroundColor: colors.bg, borderColor: colors.border }, active && { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}
                      onPress={() => setFormCategory(cat)}>
                      <CategoryIcon category={cat} size={16} />
                      <Text style={[styles.catPillText, { color: colors.textSecondary }, active && { color: colors.primary, fontWeight: '600' }]}>{cat}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }, saving && { opacity: 0.5 }]}
                onPress={handleAdd} disabled={saving}>
                {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>保存</Text>}
              </TouchableOpacity>

            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: spacing.xl, paddingTop: 60 },
  headerTitle: { fontSize: 28, fontWeight: '700' },
  headerSub: { fontSize: 15, marginTop: spacing.xs },
  summaryCard: { borderRadius: radius.lg, padding: spacing.xl, marginHorizontal: spacing.xl, marginBottom: spacing.md, ...shadows.sm },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontSize: 14 },
  summaryTotal: { fontSize: 24, fontWeight: '700' },
  subSummary: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  subSummaryText: { fontSize: 13 },
  summaryDivider: { height: 1, marginVertical: spacing.md },
  settlementRow: { alignItems: 'center' },
  settlementLabel: { fontSize: 15, fontWeight: '600' },
  categoryChip: { borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, marginRight: spacing.sm },
  categoryChipText: { fontSize: 12 },
  filterBar: { paddingHorizontal: spacing.xl, marginBottom: spacing.sm },
  filterChip: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.full, marginRight: spacing.sm, borderWidth: 1 },
  filterText: { fontSize: 13 },
  list: { padding: spacing.xl, paddingTop: spacing.sm },
  expenseCard: { borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.sm, ...shadows.sm },
  expenseRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  expenseTitle: { fontSize: 15, fontWeight: '600' },
  expenseMeta: { fontSize: 12, marginTop: 2 },
  expenseRight: { alignItems: 'flex-end' },
  expenseAmount: { fontSize: 16, fontWeight: '700' },
  paidBadge: { borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 2, marginTop: spacing.xs },
  paidText: { fontSize: 11, fontWeight: '600' },
  fab: { position: 'absolute', right: 24, bottom: 24, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', ...shadows.lg },
  fabText: { fontSize: 28, color: '#fff', lineHeight: 30 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 18, fontWeight: '600' },
  // ===== 居中卡片 Modal =====
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalWrapper: { width: '88%', maxWidth: 360 },
  modalCard: { borderRadius: 20, paddingVertical: 28, paddingHorizontal: 24, ...shadows.lg },
  modalTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalTitle: { fontSize: 20, fontWeight: '700', letterSpacing: 0.3 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  closeBtnText: { fontSize: 14 },

  visRow: { alignItems: 'flex-end', marginBottom: 16 },
  visPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  visPillText: { fontSize: 12, fontWeight: '500' },

  fieldLabel: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 14 },
  underlineInput: { borderBottomWidth: 1, paddingVertical: 10, fontSize: 16, marginBottom: 4 },

  splitRow: { flexDirection: 'row', gap: 8 },
  splitPill: { flex: 1, paddingVertical: 10, borderRadius: 20, alignItems: 'center', borderWidth: 1 },
  splitPillText: { fontSize: 14, fontWeight: '600' },

  amountCentered: { flexDirection: 'row', justifyContent: 'center', alignItems: 'baseline', paddingVertical: 12, borderBottomWidth: 1, marginBottom: 4 },
  amountSymbol: { fontSize: 28, fontWeight: '300', marginRight: 4 },
  amountInput: { fontSize: 36, fontWeight: '700', textAlign: 'center', minWidth: 150 },

  customRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  customLabel: { fontSize: 14, width: 70 },
  customInputWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, paddingBottom: 6 },
  customPrefix: { fontSize: 16, marginRight: 4 },
  customInput: { flex: 1, fontSize: 16, paddingVertical: 4 },

  previewBox: { borderRadius: 12, padding: 14, marginVertical: 12 },
  previewLine: { fontSize: 14, lineHeight: 22 },

  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16, borderWidth: 1 },
  catPillText: { fontSize: 13 },

  saveBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 20 },
  saveBtnText: { fontSize: 17, fontWeight: '600', color: '#fff' },
});
