import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useColors, spacing, radius } from '../theme';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  /** Max height of the sheet content area (default 400) */
  maxHeight?: number;
  /** Variant: 'bottom' slides up from bottom (default), 'center' appears centered */
  variant?: 'bottom' | 'center';
}

/**
 * Standardised bottom-sheet / centered modal.
 *
 * - Bottom variant: slides up from the bottom with overlay.
 * - Center variant: appears centered (for forms, confirmations).
 */
export function BottomSheet({ visible, onClose, title, children, maxHeight = 400, variant = 'bottom' }: BottomSheetProps) {
  const colors = useColors();

  if (variant === 'center') {
    return (
      <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
        <TouchableOpacity style={styles.centerOverlay} activeOpacity={1} onPress={onClose}>
          <TouchableOpacity activeOpacity={1} onPress={() => {}}>
            <View style={[styles.centerSheet, { backgroundColor: colors.card }]}>
              {title && (
                <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
              )}
              <ScrollView bounces={false} style={{ maxHeight }} nestedScrollEnabled>
                {children}
              </ScrollView>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity activeOpacity={1} onPress={() => {}}>
          <View style={[styles.sheet, { backgroundColor: colors.card }]}>
            <View style={styles.handle} />
            {title && (
              <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
            )}
            <ScrollView bounces={false} style={{ maxHeight }} nestedScrollEnabled>
              {children}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Bottom variant
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    maxHeight: '85%',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D0D0D0',
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },

  // Center variant
  centerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerSheet: {
    width: '88%',
    maxWidth: 360,
    borderRadius: radius.xl,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
    maxHeight: '80%',
  },

  // Shared
  title: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
});
