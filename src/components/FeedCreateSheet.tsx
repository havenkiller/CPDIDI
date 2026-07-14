import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
} from 'react-native';
import { BottomSheet } from './BottomSheet';
import { useColors, spacing, radius } from '../theme';
import { Ionicons } from '../utils/icons';

interface FeedCreateSheetProps {
  visible: boolean;
  onClose: () => void;
  onCreatePost: (content: string) => void;
  onShareAnalysis: () => void;
}

export default function FeedCreateSheet({
  visible,
  onClose,
  onCreatePost,
  onShareAnalysis,
}: FeedCreateSheetProps) {
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<'text' | 'share'>('text');
  const [content, setContent] = useState('');

  const maxChars = 500;

  const handlePost = () => {
    const trimmed = content.trim();
    if (trimmed) {
      onCreatePost(trimmed);
      setContent('');
      setActiveTab('text');
    }
  };

  const handleClose = () => {
    setContent('');
    setActiveTab('text');
    onClose();
  };

  const handleShareAnalysisPress = () => {
    setActiveTab('text');
    onShareAnalysis();
  };

  return (
    <BottomSheet visible={visible} onClose={handleClose} title="发布动态" variant="center">
      <ScrollView bounces={false} nestedScrollEnabled>
        {/* Tab bar */}
        <View style={[styles.tabRow, { borderBottomColor: colors.divider }]}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'text' && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
            ]}
            onPress={() => setActiveTab('text')}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === 'text' ? colors.primary : colors.textSecondary },
              ]}
            >
              写文字
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'share' && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
            ]}
            onPress={() => setActiveTab('share')}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === 'share' ? colors.primary : colors.textSecondary },
              ]}
            >
              分享分析
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'text' ? (
          <>
            {/* Text input */}
            <View style={[styles.inputContainer, { backgroundColor: colors.bg }]}>
              <TextInput
                style={[styles.textInput, { color: colors.textPrimary }]}
                placeholder="说说你的想法..."
                placeholderTextColor={colors.textLight}
                multiline
                value={content}
                onChangeText={setContent}
                maxLength={maxChars}
                textAlignVertical="top"
              />
            </View>
            <View style={styles.charCountRow}>
              <Text style={[styles.charCount, { color: colors.textLight }]}>
                {content.length}/{maxChars}
              </Text>
            </View>

            {/* Post button */}
            <TouchableOpacity
              style={[
                styles.postBtn,
                { backgroundColor: colors.primary },
                !content.trim() && { opacity: 0.5 },
              ]}
              onPress={handlePost}
              disabled={!content.trim()}
            >
              <Text style={styles.postBtnText}>发布</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            {/* Share tab content */}
            <View style={styles.shareTabContent}>
              <View style={[styles.shareIconWrap, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name="share-outline" size={36} color={colors.primary} />
              </View>
              <Text style={[styles.shareDesc, { color: colors.textSecondary }]}>
                将你的分析结果分享到广场，帮助其他情侣更好地理解彼此
              </Text>
              <TouchableOpacity
                style={[styles.shareBtn, { backgroundColor: colors.primary }]}
                onPress={handleShareAnalysisPress}
              >
                <Ionicons name="document-text-outline" size={18} color="#fff" />
                <Text style={styles.shareBtnText}>选择分析记录</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
  },
  inputContainer: {
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 120,
  },
  textInput: {
    fontSize: 15,
    lineHeight: 22,
    minHeight: 100,
  },
  charCountRow: {
    alignItems: 'flex-end',
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  charCount: {
    fontSize: 12,
  },
  postBtn: {
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  postBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  shareTabContent: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  shareIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  shareDesc: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  shareBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});
