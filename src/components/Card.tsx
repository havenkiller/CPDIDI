import React from 'react';
import { View, ViewStyle, StyleSheet, TouchableOpacity } from 'react-native';
import { useColors, radius, spacing, shadows } from '../theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  /** Removes default padding */
  noPadding?: boolean;
  /** Removes the 1px border */
  borderless?: boolean;
  /** Left accent stripe color (borderLeftWidth will be 1px) */
  accentColor?: string;
}

/**
 * Unified card component.
 *
 * - Consistent border-radius, padding, shadow, background.
 * - Optional left accent stripe via `accentColor` (at 1px width).
 * - Optional `onPress` to make the whole card tappable.
 */
export function Card({ children, style, onPress, noPadding = false, borderless = false, accentColor }: CardProps) {
  const colors = useColors();

  const content = (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
        noPadding && { padding: 0 },
        borderless && { borderWidth: 0 },
        accentColor && { borderLeftColor: accentColor, borderLeftWidth: 1 },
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
    borderWidth: 1,
    ...shadows.sm,
  },
});
