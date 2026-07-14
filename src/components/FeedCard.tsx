import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Animated,
} from 'react-native';
import { useColors, spacing, radius, shadows } from '../theme';
import { Ionicons } from '../utils/icons';
import { formatDatetime } from '../utils/date';
import { showConfirm } from '../utils/confirm';

export interface FeedItem {
  id: number;
  post_type: string;
  user_id?: number;
  share_type?: string;
  nickname: string | null;
  content?: string | null;
  description_truncated?: string | null;
  root_cause?: string;
  tags: string[];
  like_count: number;
  has_liked: boolean;
  created_at: string;
}

interface FeedCardProps {
  item: FeedItem;
  onLike: (id: number) => void;
  onDelete: (id: number, postType: string) => void;
  colors: any;
  currentUserId?: number;
  showDelete?: boolean;
}

const TAG_COLORS: Record<string, string> = {
  '沟通方式': '#E8735A', '安全感': '#8B6B9D', '被忽视': '#E85A5A',
  '情绪价值': '#FF6B8A', '独立性': '#6BB5B5', '信任': '#6BBF75',
  '期待落差': '#FFB347', '表达方式': '#E8735A', '尊重': '#6BB5B5',
  '关心': '#6BBF75', '理解': '#8B6B9D', '陪伴': '#6BB5B5',
};

export default function FeedCard({ item, onLike, onDelete, colors, currentUserId, showDelete }: FeedCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const isShare = item.post_type === 'share';
  const displayName = item.share_type === 'nickname' && item.nickname ? item.nickname : '匿名用户';
  const avatarLetter = item.share_type === 'nickname' && item.nickname ? item.nickname[0] : '匿';
  const postTypeLabel = isShare ? '分析分享' : '心情动态';

  // Only allow delete for own posts when showDelete is explicitly enabled
  const canDelete = showDelete === true && currentUserId != null && item.user_id === currentUserId;

  const handleLikePress = useCallback(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.3,
        useNativeDriver: true,
        friction: 3,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 3,
      }),
    ]).start();
    onLike(item.id);
  }, [item.id, onLike, scaleAnim]);

  const handleDelete = useCallback(() => {
    setShowMenu(false);
    showConfirm('确认删除', '确定要删除这条动态吗？', '删除', () => {
      onDelete(item.id, item.post_type);
    });
  }, [item.id, item.post_type, onDelete]);

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>{avatarLetter}</Text>
          </View>
          <View style={styles.headerInfo}>
            <View style={styles.nameRow}>
              <Text style={[styles.nickname, { color: colors.textPrimary }]} numberOfLines={1}>
                {displayName}
              </Text>
              <View style={[styles.badge, { backgroundColor: isShare ? colors.primaryLight : colors.secondaryLight }]}>
                <Text style={[styles.badgeText, { color: isShare ? colors.primary : colors.secondary }]}>
                  {postTypeLabel}
                </Text>
              </View>
            </View>
            <Text style={[styles.time, { color: colors.textLight }]}>
              {formatDatetime(item.created_at)}
            </Text>
          </View>
        </View>
      </View>

      {/* Content area */}
      {isShare ? (
        <>
          {item.description_truncated ? (
            <Text style={[styles.desc, { color: colors.textPrimary }]} numberOfLines={3}>
              {item.description_truncated}
            </Text>
          ) : null}
          {item.root_cause ? (
            <View style={[styles.rootCauseBox, { backgroundColor: colors.bg, borderLeftColor: colors.primary }]}>
              <Text style={[styles.rootCauseLabel, { color: colors.primary }]}>根本原因</Text>
              <Text style={[styles.rootCauseText, { color: colors.textPrimary }]} numberOfLines={4}>
                {item.root_cause}
              </Text>
            </View>
          ) : null}
        </>
      ) : (
        <Text style={[styles.content, { color: colors.textPrimary }]}>
          {item.content}
        </Text>
      )}

      {/* Tags row (share type only) */}
      {isShare && item.tags?.length > 0 && (
        <View style={styles.tagRow}>
          {item.tags.map((tag: string, i: number) => (
            <View
              key={i}
              style={[styles.tag, { backgroundColor: (TAG_COLORS[tag] || colors.primary) + '20' }]}
            >
              <Text style={[styles.tagText, { color: TAG_COLORS[tag] || colors.primary }]}>
                {tag}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Interaction bar */}
      <View style={[styles.footer, { borderTopColor: colors.divider }]}>
        <TouchableOpacity
          style={styles.footerBtn}
          onPress={handleLikePress}
          activeOpacity={0.7}
        >
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Ionicons
              name={item.has_liked ? 'heart' : 'heart-outline'}
              size={20}
              color={item.has_liked ? colors.love : colors.textSecondary}
            />
          </Animated.View>
          <Text
            style={[
              styles.footerText,
              { color: colors.textSecondary },
              item.has_liked && { color: colors.love },
            ]}
          >
            {item.like_count || 0}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerBtn} activeOpacity={0.7}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>评论</Text>
        </TouchableOpacity>

        {canDelete && (
          <View style={styles.menuWrapper}>
            <TouchableOpacity
              style={styles.footerBtn}
              onPress={() => setShowMenu((prev) => !prev)}
              activeOpacity={0.7}
            >
              <Ionicons name="ellipsis-horizontal" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
            {showMenu && (
              <View style={[styles.menuDropdown, { backgroundColor: colors.card, borderColor: colors.divider }]}>
                <TouchableOpacity style={styles.menuItem} onPress={handleDelete}>
                  <Ionicons name="trash-outline" size={16} color={colors.error} />
                  <Text style={[styles.menuItemText, { color: colors.error }]}>删除</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '700',
  },
  headerInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  nickname: {
    fontSize: 14,
    fontWeight: '600',
    maxWidth: 140,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    borderRadius: radius.sm,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  time: {
    fontSize: 11,
    marginTop: 2,
  },
  desc: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: spacing.sm,
  },
  rootCauseBox: {
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 3,
  },
  rootCauseLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  rootCauseText: {
    fontSize: 14,
    lineHeight: 22,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.md,
  },
  footerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    minHeight: 44,
    minWidth: 44,
  },
  footerText: {
    fontSize: 13,
  },
  menuWrapper: {
    marginLeft: 'auto',
    position: 'relative',
  },
  menuDropdown: {
    position: 'absolute',
    right: 0,
    top: 40,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.xs,
    zIndex: 100,
    ...shadows.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    minWidth: 100,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
