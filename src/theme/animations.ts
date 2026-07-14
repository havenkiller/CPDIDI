// ===== Shared Animation Presets =====
// Reusable Animated configurations and hooks for consistent motion.

import { useRef, useEffect, useCallback } from 'react';
import { Animated } from 'react-native';

// == Timing Presets ==
export const timingPresets = {
  fast: { duration: 200, useNativeDriver: true },
  normal: { duration: 300, useNativeDriver: true },
  slow: { duration: 500, useNativeDriver: true },
} as const;

// == Spring Presets ==
export const springPresets = {
  gentle: { damping: 20, stiffness: 150, useNativeDriver: true },
  snappy: { damping: 15, stiffness: 200, useNativeDriver: true },
  bouncy: { damping: 10, stiffness: 100, useNativeDriver: true },
} as const;

// == Stagger Delay ==
export const staggerDelay = (index: number, baseMs = 80) => baseMs * index;

// == Hooks ==

/** Fade-in on mount: opacity 0 → 1 */
export function useFadeIn(duration = 300) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration,
      useNativeDriver: true,
    }).start();
  }, [opacity, duration]);

  return opacity;
}

/** Slide-up on mount: translateY + fade */
export function useSlideUp(translateYDistance = 20, duration = 400) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(translateYDistance)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        damping: 15,
        stiffness: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY, duration, translateYDistance]);

  return { opacity, translateY };
}

/** Press scale: returns scale value and handlers */
export function usePressScale() {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = useCallback(() => {
    Animated.spring(scale, {
      toValue: 0.96,
      damping: 20,
      stiffness: 300,
      useNativeDriver: true,
    }).start();
  }, [scale]);

  const onPressOut = useCallback(() => {
    Animated.spring(scale, {
      toValue: 1,
      damping: 20,
      stiffness: 300,
      useNativeDriver: true,
    }).start();
  }, [scale]);

  return { scale, onPressIn, onPressOut };
}
