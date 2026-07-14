import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { useColors, spacing, radius } from '../theme';
import { Ionicons } from '../utils/icons';

interface CommentSectionProps {
  postId: number;
  colors: any;
}

export default function CommentSection({ postId: _postId, colors }: CommentSectionProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={[styles.container, { borderTopColor: colors.divider, borderTopWidth: StyleSheet.hairlineWidth }]}>
      {/* Toggle button */}
      <TouchableOpacity
        style={styles.toggleBtn}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <Ionicons
          name={expanded ? 'chevron-up-outline' : 'chatbubble-outline'}
          size={18}
          color={colors.textSecondary}
        />
        <Text style={[styles.toggleText, { color: colors.textSecondary }]}>
          {expanded ? '收起评论' : '评论'}
        </Text>
      </TouchableOpacity>

      {/* Expanded content */}
      {expanded && (
        <View style={styles.expanded}>
          {/* Comment input (disabled placeholder) */}
          <View style={[styles.inputRow, { backgroundColor: colors.bg, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { color: colors.textPrimary }]}
              placeholder="写评论..."
              placeholderTextColor={colors.textLight}
              editable={false}
            />
            <Text style={[styles.sendPlaceholder, { color: colors.textLight }]}>发送</Text>
          </View>
          {/* Coming soon message */}
          <View style={styles.comingSoon}>
            <Ionicons name="time-outline" size={20} color={colors.textLight} />
            <Text style={[styles.comingSoonText, { color: colors.textLight }]}>
              评论功能即将上线
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    minHeight: 44,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '500',
  },
  expanded: {
    paddingBottom: spacing.md,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.md,
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: spacing.sm,
  },
  sendPlaceholder: {
    fontSize: 14,
    fontWeight: '500',
  },
  comingSoon: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.lg,
  },
  comingSoonText: {
    fontSize: 13,
  },
});
