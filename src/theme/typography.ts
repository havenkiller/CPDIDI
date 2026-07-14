import { StyleSheet } from 'react-native';
import type { ThemeColors } from './types';

// ===== Typography Factory =====
// Creates a StyleSheet with styles bound to the given theme colors.

export const createTypography = (colors: ThemeColors) =>
  StyleSheet.create({
    heroTitle: {
      fontSize: 32,
      fontWeight: '700',
      color: colors.textPrimary,
      lineHeight: 42,
      letterSpacing: 0.3,
    },
    heroSubtitle: {
      fontSize: 16,
      color: colors.textSecondary,
      lineHeight: 26,
      letterSpacing: 0.2,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: colors.textPrimary,
      lineHeight: 28,
    },
    cardTitle: {
      fontSize: 17,
      fontWeight: '600',
      color: colors.textPrimary,
      lineHeight: 24,
    },
    body: {
      fontSize: 15,
      color: colors.textPrimary,
      lineHeight: 24,
    },
    bodySecondary: {
      fontSize: 15,
      color: colors.textSecondary,
      lineHeight: 24,
    },
    caption: {
      fontSize: 13,
      color: colors.textLight,
      lineHeight: 18,
    },
    label: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
      letterSpacing: 0.5,
    },
    button: {
      fontSize: 17,
      fontWeight: '600',
      color: colors.textWhite,
      letterSpacing: 0.3,
    },
  });
