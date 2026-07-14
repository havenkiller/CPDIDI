// ===== Theme System — Public API =====
//
// All theme exports are available from this barrel file.
// For dynamic/contextual theme access, use useTheme() or useColors() hooks.

// Types
export type { ThemeColors, ThemeName, Theme } from './types';

// Design tokens (static)
export { spacing, radius, shadows, HEADER_TOP } from './tokens';

// OKLCH color utilities
export { oklch, hexToOklch } from './oklch';

// Typography factory
export { createTypography } from './typography';

// Complete theme color records
export { THEMES } from './themes';

// Theme context provider & hooks
export { ThemeProvider, useTheme, useColors } from './ThemeContext';

// ===== Static default colors (backward compatibility) =====
// Existing code that imports `colors` from `src/theme` will continue to work,
// returning the default CORAL palette.
import { THEMES } from './themes';

/** @deprecated Use `useColors()` hook or `THEMES[themeName].colors` instead. */
export const colors = THEMES.coral;
