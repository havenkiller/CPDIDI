import React from 'react';
import FeedScreen from './FeedScreen';

/**
 * MyPostsScreen — 用户个人空间，查看和管理自己发布的历史动态。
 * Reuses FeedScreen in "own-only" mode with delete enabled.
 */
export default function MyPostsScreen() {
  return <FeedScreen showOwnOnly={true} showDelete={true} />;
}
