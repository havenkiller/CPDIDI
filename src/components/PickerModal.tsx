import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { BottomSheet } from './BottomSheet';
import { useColors, spacing } from '../theme';

interface PickerModalProps {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
  /** Background color variant: 'bgSecondary' (default) or 'bg' */
  variant?: 'bgSecondary' | 'bg';
  /** Show a ▼ arrow on the trigger */
  showArrow?: boolean;
  /** Minimum width of the trigger button */
  minWidth?: number;
}

/**
 * Unified picker component that opens a bottom sheet with selectable options.
 * Replaces the duplicated ModalPicker / PickerDropdown across screens.
 */
export function PickerModal({ value, onChange, options, placeholder, variant = 'bgSecondary', showArrow = false, minWidth = 80 }: PickerModalProps) {
  const colors = useColors();
  const [visible, setVisible] = useState(false);

  const bgColor = variant === 'bg' ? colors.bg : colors.bgSecondary;

  return (
    <View>
      <TouchableOpacity
        style={[styles.trigger, { backgroundColor: bgColor, borderColor: colors.border }, { minWidth }]}
        onPress={() => setVisible(true)}
      >
        <Text
          style={[styles.triggerText, { color: value ? colors.textPrimary : colors.textLight }]}
          numberOfLines={1}
        >
          {value || placeholder}
        </Text>
        {showArrow && <Text style={[styles.arrow, { color: colors.textLight }]}>▼</Text>}
      </TouchableOpacity>

      <BottomSheet visible={visible} onClose={() => setVisible(false)} title={`选择${placeholder}`}>
        <FlatList
          data={options}
          keyExtractor={(item) => item}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.option,
                { borderBottomColor: colors.divider },
                value === item && { backgroundColor: colors.primaryLight },
              ]}
              onPress={() => { onChange(item); setVisible(false); }}
            >
              <Text
                style={[
                  styles.optionText,
                  { color: colors.textPrimary },
                  value === item && { color: colors.primary, fontWeight: '600' },
                ]}
              >
                {item}
              </Text>
              {value === item && <Text style={[styles.checkmark, { color: colors.primary }]}>✓</Text>}
            </TouchableOpacity>
          )}
        />
        <TouchableOpacity style={styles.cancelBtn} onPress={() => setVisible(false)}>
          <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>取消</Text>
        </TouchableOpacity>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  triggerText: { fontSize: 14, flex: 1 },
  arrow: { fontSize: 10, marginLeft: spacing.xs },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
  },
  optionText: { fontSize: 16 },
  checkmark: { fontSize: 18, fontWeight: '700' },
  cancelBtn: { marginTop: spacing.lg, alignItems: 'center', paddingVertical: spacing.md },
  cancelBtnText: { fontSize: 16 },
});
