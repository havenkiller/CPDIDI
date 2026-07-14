import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { useColors, spacing, radius, shadows, HEADER_TOP } from '../theme';
import * as api from '../services/api';
import { Ionicons } from '../utils/icons';
import FeedCard from '../components/FeedCard';
import type { FeedItem } from '../components/FeedCard';
import FeedCreateSheet from '../components/FeedCreateSheet';
import CommentSection from '../components/CommentSection';

// In the public hall (分析广场), users can only view posts, not delete them.
// Delete functionality is available in the user's personal space (我的动态).

export default function FeedScreen({ showOwnOnly = false, showDelete = false }: { showOwnOnly?: boolean; showDelete?: boolean }) {
  const colors = useColors();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [showCreateSheet, setShowCreateSheet] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | undefined>(undefined);
  const pageRef = useRef(1);

  const fetchFeed = useCallback(async (isRefresh = false) => {
    if (!api.getToken()) { setLoading(false); return; }
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const currentPage = isRefresh ? 1 : pageRef.current;
      const data = await api.feed.list(currentPage);
      if (isRefresh) {
        setItems(data);
        pageRef.current = 1;
      } else {
        setItems(prev => [...prev, ...data]);
        pageRef.current += 1;
      }
      setHasMore(data.length === 20);
    } catch (e: any) { console.log('Feed fetch failed:', e.message); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  // Fetch current user ID for permission checks
  useEffect(() => {
    if (api.getToken()) {
      api.auth.getProfile().then(p => {
        if (p.id) setCurrentUserId(p.id);
      }).catch(() => {});
    }
  }, []);

  useEffect(() => { fetchFeed(); }, [fetchFeed]);

  const handleLike = async (id: number) => {
    try {
      const res = await api.feed.toggleLike(id);
      setItems(prev => prev.map(item =>
        item.id === id ? { ...item, has_liked: res.liked, like_count: res.like_count } : item
      ));
    } catch (e: any) { /* silent */ }
  };

  const handleDelete = async (id: number, postType: string) => {
    try {
      if (postType === 'share') {
        await api.feed.delete(id);
      } else {
        await api.feed.deletePost(id);
      }
      setItems(prev => prev.filter(item => item.id !== id));
    } catch (e: any) { /* silent */ }
  };

  const handleCreatePost = async (content: string) => {
    try {
      await api.feed.createPost(content);
      setShowCreateSheet(false);
      fetchFeed(true);
    } catch (e: any) { /* silent */ }
  };

  const renderItem = ({ item }: { item: FeedItem }) => (
    <View>
      <FeedCard
        item={item}
        onLike={handleLike}
        onDelete={handleDelete}
        colors={colors}
        currentUserId={currentUserId}
        showDelete={showDelete}
      />
      <CommentSection postId={item.id} colors={colors} />
    </View>
  );

  // Filter to show only current user's posts when in personal space
  const displayItems = showOwnOnly && currentUserId
    ? items.filter(item => item.user_id === currentUserId)
    : items;

  return (
    <View style={[styles.container, { backgroundColor: colors.bgSecondary }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Ionicons name="globe-outline" size={28} color={colors.textPrimary} />
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>分析广场</Text>
        </View>
        <Text style={[styles.headerSub, { color: colors.textSecondary }]}>看看其他情侣的分析案例</Text>
      </View>

      {/* Feed list */}
      <FlatList
        data={displayItems}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchFeed(true)}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        onEndReached={() => {
          if (hasMore && !loading && !refreshing) fetchFeed();
        }}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          loading ? null : (
            <View style={styles.empty}>
              <View style={[styles.emptyIconWrap, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name="newspaper-outline" size={36} color={colors.primary} />
              </View>
              <Text style={[styles.emptyText, { color: colors.textPrimary }]}>还没有动态</Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                {showOwnOnly ? '你还没有发布过动态' : '发布第一条动态，记录你们的点点滴滴'}
              </Text>
              <TouchableOpacity
                style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
                onPress={() => setShowCreateSheet(true)}
              >
                <Ionicons name="add" size={18} color="#fff" />
                <Text style={styles.emptyBtnText}>发布第一条</Text>
              </TouchableOpacity>
            </View>
          )
        }
        ListFooterComponent={
          loading && !refreshing ? (
            <ActivityIndicator
              color={colors.primary}
              style={styles.loadingFooter}
            />
          ) : null
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => setShowCreateSheet(true)}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Create sheet */}
      <FeedCreateSheet
        visible={showCreateSheet}
        onClose={() => setShowCreateSheet(false)}
        onCreatePost={handleCreatePost}
        onShareAnalysis={() => {
          setShowCreateSheet(false);
          // Navigate to analysis flow — extend as needed
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    padding: spacing.xl,
    paddingTop: HEADER_TOP,
  },
  headerTitle: { fontSize: 28, fontWeight: '700' },
  headerSub: { fontSize: 15, marginTop: spacing.xs },
  list: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: 80,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: spacing.xl,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyText: { fontSize: 18, fontWeight: '600', marginBottom: spacing.xs },
  emptySub: { fontSize: 14, textAlign: 'center', marginBottom: spacing.xl },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  emptyBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
  loadingFooter: { padding: spacing.xl },
});
