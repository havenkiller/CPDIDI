import React from 'react';
import { Text, StyleSheet, TouchableOpacity, ActivityIndicator, View } from 'react-native';
import { useColors } from '../theme';
import { spacing, radius } from '../theme';
import { Icon } from '../utils/icons';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  style?: any;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
}: ButtonProps) {
  const colors = useColors();

  const bgColor = {
    primary: colors.primary,
    secondary: colors.bgSecondary,
    ghost: 'transparent',
    danger: colors.error,
  }[variant];

  const textColor = {
    primary: colors.textWhite,
    secondary: colors.textPrimary,
    ghost: colors.primary,
    danger: colors.textWhite,
  }[variant];

  const heightMap = { sm: 36, md: 44, lg: 52 };
  const iconSizeMap = { sm: 16, md: 18, lg: 20 };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[
        styles.base,
        {
          backgroundColor: disabled ? colors.border : bgColor,
          height: heightMap[size],
          borderRadius: radius.md,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <View style={styles.content}>
          {icon ? (
            <Icon
              name={icon}
              size={iconSizeMap[size]}
              color={textColor}
              style={{ marginRight: spacing.sm }}
            />
          ) : null}
          <Text
            style={[
              styles.label,
              {
                color: textColor,
                fontSize: size === 'sm' ? 14 : size === 'lg' ? 17 : 15,
              },
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontWeight: '600',
  },
});
