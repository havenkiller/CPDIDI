import React, { useRef } from 'react';
import {
  View, Text, Animated, PanResponder, TouchableOpacity,
  StyleSheet, GestureResponderEvent, PanResponderGestureState, Platform,
} from 'react-native';
import { useColors, spacing, radius } from '../theme';

const SWIPE_THRESHOLD = -70;
const ACTION_WIDTH = 80;
const SPRING_CONFIG = { damping: 20, stiffness: 200, mass: 0.5 };

interface SwipeableRowProps {
  children: React.ReactNode;
  onDelete: () => void;
  deleteLabel?: string;
}

export function SwipeableRow({ children, onDelete, deleteLabel = '删除' }: SwipeableRowProps) {
  const colors = useColors();
  const translateX = useRef(new Animated.Value(0)).current;
  const isOpen = useRef(false);

  const snapTo = (toValue: number) => {
    Animated.spring(translateX, {
      toValue,
      useNativeDriver: false,
      ...SPRING_CONFIG,
    }).start();
    isOpen.current = toValue !== 0;
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs: PanResponderGestureState) =>
        Math.abs(gs.dx) > 10 && Math.abs(gs.dx) > Math.abs(gs.dy),
      onPanResponderMove: (_, gs: PanResponderGestureState) => {
        // Clamp: only allow left swipe up to ACTION_WIDTH
        const offset = Math.min(0, Math.max(-ACTION_WIDTH, isOpen.current ? gs.dx - ACTION_WIDTH : gs.dx));
        translateX.setValue(offset);
      },
      onPanResponderRelease: (_, gs: PanResponderGestureState) => {
        if (gs.dx < SWIPE_THRESHOLD) {
          snapTo(-ACTION_WIDTH);
        } else {
          snapTo(0);
        }
      },
    })
  ).current;

  const handleDelete = () => {
    snapTo(0);
    setTimeout(onDelete, 250);
  };

  return (
    <View style={styles.wrapper}>
      {/* Hidden delete action behind the card */}
      <View style={[styles.actionContainer, { backgroundColor: colors.error }]}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleDelete}
          activeOpacity={0.8}
        >
          <Text style={[styles.actionText, { color: '#fff' }]}>{deleteLabel}</Text>
        </TouchableOpacity>
      </View>

      {/* Foreground card */}
      <Animated.View
        {...(Platform.OS !== 'web' ? panResponder.panHandlers : {})}
        style={[
          styles.foreground,
          { backgroundColor: colors.card },
          { transform: [{ translateX }] },
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.sm,
    position: 'relative',
    overflow: 'hidden',
    borderRadius: radius.md,
  },
  actionContainer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: ACTION_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
    borderTopRightRadius: radius.md,
    borderBottomRightRadius: radius.md,
  },
  actionButton: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 1,
  },
  foreground: {
    borderRadius: radius.md,
  },
});
