import React, { useRef, useEffect, useMemo } from 'react';
import { Animated, ViewProps } from 'react-native';

// ========================================================================
// FadeInView
//
// Animates its children from opacity 0 / translateY 20 to fully visible
// on mount. Accepts delay and duration parameters.
// ========================================================================

interface FadeInViewProps extends ViewProps {
  /** Delay before animation starts (ms), default: 0 */
  delay?: number;
  /** Animation duration (ms), default: 400 */
  duration?: number;
  /** Starting translateY offset, default: 20 */
  translateY?: number;
  /** Children */
  children?: React.ReactNode;
}

const FadeInView: React.FC<FadeInViewProps> = ({
  delay = 0,
  duration = 400,
  translateY = 20,
  style,
  children,
  ...rest
}) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const offset = useRef(new Animated.Value(translateY)).current;

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(offset, {
        toValue: 0,
        duration,
        delay,
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [opacity, offset, duration, delay]);

  const animatedStyle = useMemo(
    () => ({
      opacity: opacity as any,
      transform: [{ translateY: offset as any }],
    }),
    [opacity, offset],
  );

  return (
    <Animated.View style={[animatedStyle, style]} {...rest}>
      {children}
    </Animated.View>
  );
};

export default FadeInView;
