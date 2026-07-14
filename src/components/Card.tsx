import React from 'react';
import { View, ViewStyle, StyleSheet, TouchableOpacity } from 'react-native';
import { useColors, radius, spacing, shadows } from '../theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  /** Removes default padding */
  noPadding?: boolean;
  /** Removes border (legacy, use variant="outlined" instead) */
  borderless?: boolean;
  /** Card visual variant */
  variant?: 'elevated' | 'outlined' | 'ghost';
  /** Left accent stripe color (3px left border) */
  accentColor?: string;
}

/**
 * Unified card component with variants.
 *
 * - `elevated` (default): white bg, shadow, border, lg radius
 * - `outlined`: white bg, no shadow, border
 * - `ghost`: transparent bg, no border, no shadow (for use on colored surfaces)
 * - Optional left accent stripe via `accentColor`
 */
export function Card({
  children,
  style,
  onPress,
  noPadding = false,
  borderless = false,
  variant = 'elevated',
  accentColor,
}: CardProps) {
  const colors = useColors();

  const variantStyles: Record<string, ViewStyle> = {
    elevated: {
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderWidth: 1,
      ...shadows.sm,
    },
    outlined: {
      backgroundColor: colors.card,
      borderColor: colors.border,
      borderWidth: 1,
      shadowOpacity: 0,
      elevation: 0,
      boxShadow: 'none',
    },
    ghost: {
      backgroundColor: 'transparent',
      borderWidth: 0,
      shadowOpacity: 0,
      elevation: 0,
      boxShadow: 'none',
    },
  };

  const content = (
    <View
      style={[
        styles.card,
        variantStyles[variant],
        noPadding && { padding: 0 },
        borderless && { borderWidth: 0 },
        accentColor && { borderLeftColor: accentColor, borderLeftWidth: 3 },
        variant === 'elevated' && !accentColor && { borderLeftWidth: 1 },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.xl,
  },
});
