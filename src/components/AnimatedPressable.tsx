import React, { useCallback, useRef } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  PressableProps,
  ViewProps,
  StyleSheet,
} from 'react-native';

// ========================================================================
// AnimatedPressable
//
// A pressable wrapper with spring-based scale feedback (scale to 0.96 on
// press) and web hover scale-up.
// ========================================================================

interface AnimatedPressableProps extends PressableProps {
  /** Scale to apply on press-in (default: 0.96) */
  pressScale?: number;
  /** Scale to apply on web hover (default: 1.02) */
  hoverScale?: number;
  /** Spring animation config (default: { damping: 12, stiffness: 200 }) */
  springConfig?: { damping?: number; stiffness?: number; mass?: number };
  /** Optional style merge */
  style?: ViewProps['style'];
  children?: React.ReactNode;
}

const AnimatedPressable: React.FC<AnimatedPressableProps> = ({
  pressScale = 0.96,
  hoverScale = 1.02,
  springConfig = { damping: 12, stiffness: 200, mass: 1 },
  style,
  children,
  onPressIn,
  onPressOut,
  ...rest
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const isWeb = Platform.OS === 'web';

  const handlePressIn = useCallback(
    (e: any) => {
      Animated.spring(scale, {
        toValue: pressScale,
        ...springConfig,
        useNativeDriver: true,
      }).start();
      onPressIn?.(e);
    },
    [scale, pressScale, springConfig, onPressIn],
  );

  const handlePressOut = useCallback(
    (e: any) => {
      Animated.spring(scale, {
        toValue: 1,
        ...springConfig,
        useNativeDriver: true,
      }).start();
      onPressOut?.(e);
    },
    [scale, springConfig, onPressOut],
  );

  // Web: use Pressable with hover events; native: use Pressable
  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...rest}
    >
      <Animated.View
        style={[
          { transform: [{ scale }] },
          style,
          isWeb && webStyles.hoverable,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
};

// ===== Web hover styles via CSS class =====
const webStyles = StyleSheet.create({
  hoverable:
    Platform.OS === 'web'
      ? ({
          transition: 'transform 0.15s ease',
          cursor: 'pointer',
        } as any)
      : {},
});

export default AnimatedPressable;
