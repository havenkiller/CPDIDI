import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useColors } from '../theme';
import { spacing, radius } from '../theme';
import { Icon } from '../utils/icons';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  icon?: string;
}

export function ErrorState({
  message,
  onRetry,
  icon = 'alert-circle-outline',
}: ErrorStateProps) {
  const colors = useColors();

  return (
    <View style={[styles.container, { paddingVertical: 48 }]}>
      <View style={[styles.iconWrap, { backgroundColor: colors.bgSecondary }]}>
        <Icon name={icon} size={40} color={colors.error} />
      </View>
      <Text style={[styles.message, { color: colors.textSecondary }]}>
        {message}
      </Text>
      {onRetry ? (
        <TouchableOpacity
          onPress={onRetry}
          style={[styles.button, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.buttonText, { color: colors.textWhite }]}>
            重试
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
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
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
    color: '#FFFFFF',
  },
});
