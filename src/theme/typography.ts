import { StyleSheet, Platform } from 'react-native';
import type { ThemeColors } from './types';

// ===== Font Family Constants =====
// Outfit for headings, DM Sans for body text.
// Chinese text uses system fonts (PingFang SC / Noto Sans SC).

const FONTS = {
  // Display/Heading: Outfit
  displayBold: Platform.select({
    ios: 'Outfit-Bold',
    android: 'Outfit-Bold',
    default: 'Outfit-Bold',
  }),
  displaySemibold: Platform.select({
    ios: 'Outfit-SemiBold',
    android: 'Outfit-SemiBold',
    default: 'Outfit-SemiBold',
  }),
  displayRegular: Platform.select({
    ios: 'Outfit-Regular',
    android: 'Outfit-Regular',
    default: 'Outfit-Regular',
  }),
  // Body: DM Sans
  bodyBold: Platform.select({
    ios: 'DMSans-Bold',
    android: 'DMSans-Bold',
    default: 'DMSans-Bold',
  }),
  bodyMedium: Platform.select({
    ios: 'DMSans-Medium',
    android: 'DMSans-Medium',
    default: 'DMSans-Medium',
  }),
  bodyRegular: Platform.select({
    ios: 'DMSans-Regular',
    android: 'DMSans-Regular',
    default: 'DMSans-Regular',
  }),
};

// ===== Typography Factory =====
// Creates a StyleSheet with styles bound to the given theme colors.

export const createTypography = (colors: ThemeColors) =>
  StyleSheet.create({
    // == Display / Hero ==
    displayLarge: {
      fontSize: 36,
      fontFamily: FONTS.displayBold,
      fontWeight: '700',
      color: colors.textPrimary,
      lineHeight: 44,
      letterSpacing: -0.5,
    },
    displaySmall: {
      fontSize: 28,
      fontFamily: FONTS.displaySemibold,
      fontWeight: '600',
      color: colors.textPrimary,
      lineHeight: 36,
      letterSpacing: -0.3,
    },
    heroTitle: {
      fontSize: 32,
      fontFamily: FONTS.displayBold,
      fontWeight: '700',
      color: colors.textPrimary,
      lineHeight: 40,
      letterSpacing: -0.5,
    },
    heroSubtitle: {
      fontSize: 16,
      fontFamily: FONTS.bodyRegular,
      fontWeight: '400',
      color: colors.textSecondary,
      lineHeight: 24,
    },

    // == Section / Card Titles ==
    sectionTitle: {
      fontSize: 20,
      fontFamily: FONTS.displaySemibold,
      fontWeight: '600',
      color: colors.textPrimary,
      lineHeight: 28,
      letterSpacing: -0.2,
    },
    cardTitle: {
      fontSize: 17,
      fontFamily: FONTS.displaySemibold,
      fontWeight: '600',
      color: colors.textPrimary,
      lineHeight: 24,
      letterSpacing: -0.1,
    },

    // == Body Text ==
    body: {
      fontSize: 15,
      fontFamily: FONTS.bodyRegular,
      fontWeight: '400',
      color: colors.textPrimary,
      lineHeight: 22,
      letterSpacing: 0.2,
    },
    bodySecondary: {
      fontSize: 15,
      fontFamily: FONTS.bodyRegular,
      fontWeight: '400',
      color: colors.textSecondary,
      lineHeight: 22,
      letterSpacing: 0.2,
    },

    // == Small / Caption ==
    caption: {
      fontSize: 13,
      fontFamily: FONTS.bodyRegular,
      fontWeight: '400',
      color: colors.textLight,
      lineHeight: 18,
      letterSpacing: 0.3,
    },
    label: {
      fontSize: 13,
      fontFamily: FONTS.bodyMedium,
      fontWeight: '500',
      color: colors.textSecondary,
      lineHeight: 18,
      letterSpacing: 0.5,
    },
    overline: {
      fontSize: 11,
      fontFamily: FONTS.bodyMedium,
      fontWeight: '500',
      color: colors.textLight,
      lineHeight: 14,
      letterSpacing: 1.0,
      textTransform: 'uppercase',
    },

    // == Button ==
    button: {
      fontSize: 17,
      fontFamily: FONTS.displaySemibold,
      fontWeight: '600',
      color: colors.textWhite,
      lineHeight: 22,
      letterSpacing: 0.2,
    },
  });

// ===== Font Weights for system font fallback =====
export type FontWeight = '400' | '500' | '600' | '700';
