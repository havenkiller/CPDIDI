// ===== Shared App Constants =====
// Tag/category color mappings shared across screens.

/** Conflict tag color mapping — semantic colors, not theme tokens */
export const TAG_COLORS: Record<string, string> = {
  '沟通方式': '#E8735A',
  '安全感': '#8B6B9D',
  '被忽视': '#E85A5A',
  '情绪价值': '#FF6B8A',
  '独立性': '#6BB5B5',
  '信任': '#6BBF75',
  '期待落差': '#FFB347',
  '表达方式': '#E8735A',
  '尊重': '#6BB5B5',
  '关心': '#6BBF75',
  '理解': '#8B6B9D',
  '陪伴': '#6BB5B5',
  '金钱观': '#E8735A',
  '家庭观念': '#FFB347',
  '生活习惯': '#6BB5B5',
  '未来规划': '#8B6B9D',
  '付出感': '#FF6B8A',
};

/** Dashboard tag bar color palette */
export const TAG_BAR_COLORS = ['#E8735A', '#8B6B9D', '#6BB5B5', '#FF6B8A', '#FFB347', '#6BBF75', '#E85A5A'] as const;
