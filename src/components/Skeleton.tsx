import React, { useEffect, useRef } from 'react';
import { Animated, ViewStyle } from 'react-native';
import { useColors } from '../theme';

// ========================================================================
// Skeleton
//
// A shimmer/breathing placeholder that pulses between the theme's
// `skeleton` and `skeletonHighlight` colors.
// ========================================================================

interface SkeletonProps {
  /** Width of the skeleton block */
  width?: number | string;
  /** Height of the skeleton block */
  height?: number | string;
  /** Border radius, default: 8 */
  borderRadius?: number;
  /** Additional style overrides */
  style?: ViewStyle;
}

const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}) => {
  const colors = useColors();
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height: height as any,
          borderRadius,
          backgroundColor: colors.skeleton,
          opacity,
        },
        style,
      ]}
    />
  );
};

// ========================================================================
// SkeletonLine — a single line with configurable width
// ========================================================================

interface SkeletonLineProps {
  /** Width as percentage string or number, default: '100%' */
  width?: number | string;
  /** Height of the line, default: 14 */
  height?: number;
  /** Border radius, default: 6 */
  borderRadius?: number;
  style?: ViewStyle;
}

export const SkeletonLine: React.FC<SkeletonLineProps> = ({
  width = '100%',
  height = 14,
  borderRadius = 6,
  style,
}) => (
  <Skeleton width={width} height={height} borderRadius={borderRadius} style={style} />
);

// ========================================================================
// SkeletonParagraph — multiple lines for a paragraph placeholder
// ========================================================================

interface SkeletonParagraphProps {
  /** Number of lines, default: 3 */
  lines?: number;
  /** Line height, default: 14 */
  lineHeight?: number;
  /** Gap between lines, default: 10 */
  gap?: number;
  /** Border radius for each line, default: 6 */
  borderRadius?: number;
  style?: ViewStyle;
}

export const SkeletonParagraph: React.FC<SkeletonParagraphProps> = ({
  lines = 3,
  lineHeight = 14,
  gap = 10,
  borderRadius = 6,
  style,
}) => {
  const widths = ['100%', '92%', '80%'];
  return (
    <>
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonLine
          key={i}
          width={widths[i % widths.length]}
          height={lineHeight}
          borderRadius={borderRadius}
          style={{ marginBottom: i < lines - 1 ? gap : 0, ...style } as ViewStyle}
        />
      ))}
    </>
  );
};

// ========================================================================
// SkeletonCard — a card-shaped skeleton placeholder
// ========================================================================

interface SkeletonCardProps {
  /** Card height, default: 120 */
  height?: number;
  style?: ViewStyle;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  height = 120,
  style,
}) => (
  <Skeleton width="100%" height={height} borderRadius={16} style={style} />
);

export default Skeleton;
