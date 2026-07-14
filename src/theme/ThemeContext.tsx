import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeColors, ThemeName } from './types';
import { THEMES } from './themes';
import { spacing, radius, shadows, HEADER_TOP } from './tokens';

// ===== Constants =====

const STORAGE_KEY = '@cpdidi/theme';
const DEFAULT_THEME: ThemeName = 'coral';

// ===== Context Types =====

interface ThemeContextValue {
  /** Current theme name */
  themeName: ThemeName;
  /** All available themes (colors only) */
  themes: Record<ThemeName, ThemeColors>;
  /** Switch to a different theme */
  setTheme: (name: ThemeName) => Promise<void>;
  /** Current theme's color palette */
  colors: ThemeColors;
  /** Spacing tokens (static) */
  spacing: typeof spacing;
  /** Radius tokens (static) */
  radius: typeof radius;
  /** Shadow tokens (static) */
  shadows: typeof shadows;
  /** Header top constant */
  HEADER_TOP: number;
}

// ===== Context =====

const ThemeContext = createContext<ThemeContextValue | null>(null);

// ===== Provider =====

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [themeName, setThemeName] = useState<ThemeName>(DEFAULT_THEME);

  // Load persisted theme on mount
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored && (stored in THEMES)) {
          setThemeName(stored as ThemeName);
        }
      } catch {
        // Silently fall back to default
      }
    };
    loadTheme();
  }, []);

  // Persist and switch theme
  const setTheme = useCallback(async (name: ThemeName) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, name);
      setThemeName(name);
    } catch {
      // Silently fail persistence but still update in-memory
      setThemeName(name);
    }
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeName,
      themes: THEMES,
      setTheme,
      colors: THEMES[themeName],
      spacing,
      radius,
      shadows,
      HEADER_TOP,
    }),
    [themeName, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

// ===== Hooks =====

/**
 * Access full theme context: current theme name, all themes, setTheme,
 * current colors, and design tokens (spacing, radius, shadows).
 */
export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a <ThemeProvider>');
  }
  return ctx;
};

/**
 * Convenience hook: returns only the current theme's color palette.
 */
export const useColors = (): ThemeColors => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useColors must be used within a <ThemeProvider>');
  }
  return ctx.colors;
};
