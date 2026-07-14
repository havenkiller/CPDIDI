import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useColors, spacing } from '../theme';

interface GoBackButtonProps {
  title?: string;
}

export function GoBackButton({ title = '返回' }: GoBackButtonProps) {
  const navigation = useNavigation();
  const colors = useColors();

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => navigation.goBack()}
      activeOpacity={0.7}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Text style={[styles.arrow, { color: colors.primary }]}>‹</Text>
      <Text style={[styles.label, { color: colors.primary }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingRight: spacing.lg,
    gap: 2,
  },
  arrow: {
    fontSize: 28,
    fontWeight: '300',
    lineHeight: 30,
    marginTop: -2,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
});
