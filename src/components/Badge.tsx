import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useColors } from '../theme';
import { radius } from '../theme';

interface BadgeProps {
  count?: number;
  dot?: boolean;
  size?: 'sm' | 'md';
  color?: string;
}

export function Badge({ count, dot = false, size = 'sm', color }: BadgeProps) {
  const colors = useColors();
  const bgColor = color || colors.error;
  const isSmall = size === 'sm';

  // Dot badge (small indicator)
  if (dot) {
    return (
      <View
        style={[
          styles.dot,
          {
            backgroundColor: bgColor,
            width: isSmall ? 8 : 10,
            height: isSmall ? 8 : 10,
            borderRadius: isSmall ? 4 : 5,
          },
        ]}
      />
    );
  }

  // Count badge
  if (count === undefined || count === 0) return null;

  const displayText = count > 99 ? '99+' : String(count);

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bgColor,
          minWidth: isSmall ? 18 : 22,
          height: isSmall ? 18 : 22,
          borderRadius: isSmall ? 9 : 11,
          paddingHorizontal: isSmall ? 4 : 6,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            fontSize: isSmall ? 10 : 12,
            color: '#FFFFFF',
          },
        ]}
      >
        {displayText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    top: -2,
    right: -2,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontWeight: '700',
    textAlign: 'center',
  },
});
