import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useColors, spacing, radius, shadows } from '../theme';
import { Ionicons } from '../utils/icons';

/** 结果展示块（根本原因/道歉重点/补救行动） */
export function ResultBlock({ title, content, color, iconName }: { title: string; content: string; color: string; iconName?: string }) {
  const colors = useColors();
  return (
    <View style={[resultStyles.block, { borderLeftColor: color, backgroundColor: colors.card }]}>
      <View style={resultStyles.titleRow}>
        {iconName ? <Ionicons name={iconName as any} size={18} color={color} style={{ marginRight: 6 }} /> : null}
        <Text style={[resultStyles.blockTitle, { color: colors.textPrimary }]}>{title}</Text>
      </View>
      <Text style={[resultStyles.blockContent, { color: colors.textPrimary }]}>{content}</Text>
    </View>
  );
}

const resultStyles = StyleSheet.create({
  block: { borderRadius: radius.lg, padding: spacing.xl, borderLeftWidth: 1, ...shadows.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  blockTitle: { fontSize: 17, fontWeight: '700' },
  blockContent: { fontSize: 14, lineHeight: 22 },
});

/** 性别切换 */
export function GenderToggle({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const colors = useColors();
  return (
    <View style={genderStyles.row}>
      {['男', '女'].map((g) => (
        <TouchableOpacity
          key={g}
          style={[
            genderStyles.option,
            { borderColor: colors.border, backgroundColor: colors.bg },
            value === g && { backgroundColor: colors.primaryLight, borderColor: colors.primary },
          ]}
          onPress={() => onChange(g)}
        >
          <Text style={[
            genderStyles.text,
            { color: colors.textSecondary },
            value === g && { color: colors.primary, fontWeight: '600' },
          ]}>{g}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const genderStyles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  option: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.md, borderWidth: 1 },
  text: { fontSize: 14 },
});
