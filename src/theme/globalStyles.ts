// ===== Global Utility Styles =====
// Reusable style objects that can be combined via array spreading.
// These reference theme tokens indirectly — callers should wrap with useColors().

import { StyleSheet } from 'react-native';
import { spacing, radius, shadows } from './tokens';

export const globalStyles = StyleSheet.create({
  // == Layout ==
  fill: { flex: 1 },
  row: { flexDirection: 'row' },
  col: { flexDirection: 'column' },
  center: { justifyContent: 'center', alignItems: 'center' },
  centerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  spaceBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  wrap: { flexWrap: 'wrap' },
  absoluteFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  // == Padding ==
  pSm: { padding: spacing.sm },
  pMd: { padding: spacing.md },
  pLg: { padding: spacing.lg },
  pXl: { padding: spacing.xl },
  pxLg: { paddingHorizontal: spacing.lg },
  pxXl: { paddingHorizontal: spacing.xl },
  pySm: { paddingVertical: spacing.sm },
  pyMd: { paddingVertical: spacing.md },
  pyLg: { paddingVertical: spacing.lg },

  // == Margin ==
  mSm: { margin: spacing.sm },
  mMd: { margin: spacing.md },
  mLg: { margin: spacing.lg },
  mXl: { margin: spacing.xl },
  mtSm: { marginTop: spacing.sm },
  mtMd: { marginTop: spacing.md },
  mtLg: { marginTop: spacing.lg },
  mbSm: { marginBottom: spacing.sm },
  mbMd: { marginBottom: spacing.md },
  mbLg: { marginBottom: spacing.lg },

  // == Border Radius ==
  roundedSm: { borderRadius: radius.sm },
  roundedMd: { borderRadius: radius.md },
  roundedLg: { borderRadius: radius.lg },
  roundedXl: { borderRadius: radius.xl },
  roundedFull: { borderRadius: radius.full },
});
