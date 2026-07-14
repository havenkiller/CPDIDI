import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useColors } from '../theme';
import { spacing, radius } from '../theme';
import { Icon } from '../utils/icons';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

export function EmptyState({
  icon = 'file-tray-outline',
  title,
  description,
  actionLabel,
  onAction,
  size = 'md',
}: EmptyStateProps) {
  const colors = useColors();
  const isLarge = size === 'lg';

  return (
    <View style={[styles.container, { paddingVertical: isLarge ? 64 : 40 }]}>
      <View style={[styles.iconWrap, { backgroundColor: colors.bgSecondary }]}>
        <Icon name={icon} size={isLarge ? 48 : 36} color={colors.textLight} />
      </View>
      <Text
        style={[
          styles.title,
          {
            color: colors.textSecondary,
            fontSize: isLarge ? 18 : 16,
          },
        ]}
      >
        {title}
      </Text>
      {description ? (
        <Text style={[styles.description, { color: colors.textLight }]}>
          {description}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <TouchableOpacity
          onPress={onAction}
          style={[styles.button, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.buttonText, { color: colors.textWhite }]}>
            {actionLabel}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  button: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
