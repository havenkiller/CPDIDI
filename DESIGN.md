# CPdidi 设计系统

> 温暖精致风 (Warm Refined) — 像 Notion 般精密排版，像情侣空间般温暖。
> 记忆点：**又好用又好看** — 功能实用与视觉愉悦的平衡。

---

## 1. 设计原则

| # | 原则 | 含义 |
|---|------|------|
| 1 | **温暖不甜腻** | 暖色调但不过度粉红，像一本精装日记的温度，不像糖果店的甜腻 |
| 2 | **精致不繁复** | 每个像素都有目的。大量留白，精确间距，没有多余的装饰线 |
| 3 | **诚实的情感** | 不回避矛盾。视觉语言承认关系的复杂性，用金色而非红色代表"修复" |
| 4 | **功能即美学** | 最好的设计是让功能一目了然。排版承担视觉重量，装饰是点缀不是主体 |

---

## 2. 色彩系统 (OKLCH)

所有色值使用 OKLCH 色彩空间，确保 7 个主题在感知上均匀分布。

### 2.1 色值转换工具

React Native 不支持原生 OKLCH，需要辅助函数：

```ts
// oklchToRgb(lightness, chroma, hue) → `rgb(r, g, b)`
// oklchToHex(lightness, chroma, hue) → `#RRGGBB`
```

在 `src/theme/oklch.ts`（新建）中实现。

### 2.2 主题色令牌

每个主题包含以下色值。当前 7 个主题全部升级为 OKLCH。

#### 色值表 (以 Coral 主题为例)

| 令牌 | OKLCH | HEX | 用途 |
|------|-------|-----|------|
| `primary` | oklch(62% 0.13 40) | #D4784A | 主色 — 温暖珊瑚 |
| `primaryDark` | oklch(52% 0.13 40) | #B86138 | 主色深 — 按压状态 |
| `primaryLight` | oklch(92% 0.05 40) | #F5E6DE | 主色浅 — 背景点缀 |
| `secondary` | oklch(58% 0.08 290) | #8A7EB8 | 辅助色 — 暮光紫 |
| `secondaryLight` | oklch(90% 0.03 290) | #E8E4F0 | 辅助色浅 |
| `love` | oklch(55% 0.10 15) | #C46A7A | 爱情色 — 成熟玫瑰 |
| `calm` | oklch(62% 0.07 170) | #6A9E8E | 平静色 — 治愈绿 |
| `warm` | oklch(68% 0.12 80) | #D4A04A | 温暖色 — 金色修复 |
| `bg` | oklch(97% 0.02 75) | #F7F4F0 | 背景 — 温暖米白 |
| `bgSecondary` | oklch(95% 0.02 75) | #EFEAE4 | 背景次级 |
| `card` | oklch(100% 0 0) | #FFFFFF | 卡片背景 |
| `border` | oklch(88% 0.02 70) | #E4DDD6 | 边框线 |
| `divider` | oklch(85% 0.02 65) | #D9D2CA | 分割线 |
| `textPrimary` | oklch(20% 0.02 50) | #2D221C | 主文字 — 暖黑 |
| `textSecondary` | oklch(55% 0.03 55) | #8A7E74 | 次级文字 |
| `textLight` | oklch(70% 0.03 55) | #B0A69C | 浅文字 |
| `textWhite` | oklch(99% 0 0) | #FCFAF8 | 白色文字（非纯白） |
| `success` | oklch(62% 0.07 155) | #6BA07A | 成功 — 鼠尾草绿 |
| `warning` | oklch(68% 0.12 80) | #D4A04A | 警告 — 金色 |
| `error` | oklch(52% 0.10 35) | #C46A54 | 错误 — 砖红 |
| `surfaceElevated` | oklch(99% 0.01 70) | #F9F6F2 | 表面抬升 |
| `surfaceSunken` | oklch(93% 0.02 70) | #E8E2DC | 表面下沉 |
| `textDisabled` | oklch(75% 0.02 55) | #C0B8B0 | 禁用文字 |
| `backdrop` | oklch(15% 0.02 50 / 0.4) | rgba(35,30,26,0.4) | 遮罩层 |

**重要规则：**
- 不使用纯白 `#FFFFFF`（`card` 除外），所有白色都带暖调
- 不使用纯黑 `#000000`
- 金色 (`warm` `#D4A04A`) 用于矛盾修复场景，不用红色表示"危险"

---

## 3. 字体系统

### 3.1 字体家族

| 角色 | 字体 | 权重 | 来源 |
|------|------|------|------|
| 标题 (拉丁) | **Outfit** | 400 / 600 / 700 | Google Fonts (OFL) |
| 正文 (拉丁) | **DM Sans** | 400 / 500 / 700 | Google Fonts (OFL) |
| 标题 (中文) | 系统苹方 (PingFang SC) / Noto Sans SC | 600 / 700 | 系统内置 |

> Outfit 的圆形字怀适合情侣产品的温暖感，DM Sans 的开放字怀确保小字号清晰可读。
> 中文使用系统字体，避免引入 CJK 字体文件（~15MB）。

### 3.2 字体层级

| 样式 | fontSize | fontWeight | fontFamily | lineHeight | letterSpacing | 用途 |
|------|----------|------------|------------|------------|---------------|------|
| `displayLarge` | 36 | 700 | Outfit | 44 | -0.5 | 大标题/英雄区 |
| `displaySmall` | 28 | 600 | Outfit | 36 | -0.3 | 页面主标题 |
| `heroTitle` | 32 | 700 | Outfit | 40 | -0.5 | 已保留兼容 |
| `heroSubtitle` | 16 | 400 | DM Sans | 24 | 0 | 已保留兼容 |
| `sectionTitle` | 20 | 600 | Outfit | 28 | -0.2 | 区块标题 |
| `cardTitle` | 17 | 600 | Outfit | 24 | -0.1 | 卡片标题 |
| `body` | 15 | 400 | DM Sans | 22 | 0.2 | 正文 |
| `bodySecondary` | 15 | 400 | DM Sans | 22 | 0.2 | 次要正文 |
| `caption` | 13 | 400 | DM Sans | 18 | 0.3 | 说明文 |
| `label` | 13 | 500 | DM Sans | 18 | 0.5 | 标签/按钮文 |
| `button` | 17 | 600 | Outfit | 22 | 0.2 | 按钮文字 |
| `overline` | 11 | 500 | DM Sans | 14 | 1.0 | 眉标/小标签 |

### 3.3 字体加载

在 `App.tsx` 中使用 `useFonts`：

```tsx
import { useFonts } from 'expo-font';

const [fontsLoaded] = useFonts({
  'Outfit-Regular': require('../assets/fonts/Outfit-Regular.ttf'),
  'Outfit-SemiBold': require('../assets/fonts/Outfit-SemiBold.ttf'),
  'Outfit-Bold': require('../assets/fonts/Outfit-Bold.ttf'),
  'DMSans-Regular': require('../assets/fonts/DMSans-Regular.ttf'),
  'DMSans-Medium': require('../assets/fonts/DMSans-Medium.ttf'),
  'DMSans-Bold': require('../assets/fonts/DMSans-Bold.ttf'),
});
```

---

## 4. 间距与网格

### 4.1 基础网格

- 基础单位: **8px**
- 全局间距使用 8px 的倍数

### 4.2 间距等级

| 令牌 | px | 用途 |
|------|----|------|
| `spacing.xs` | 4 | 图标/元素内间距 |
| `spacing.sm` | 8 | 元素间间距 |
| `spacing.md` | 12 | 组件内间距 |
| `spacing.lg` | 16 | 卡片内边距 |
| `spacing.xl` | 24 | 区块间距 |
| `spacing.xxl` | 32 | 页面段落间距 |
| `spacing.xxxl` | 48 | 大区块间距 |
| `spacing.xxxxl` | 64 | 页面边距 |

### 4.3 圆角

| 令牌 | px | 用途 |
|------|----|------|
| `radius.sm` | 6 | 小元素/标签 |
| `radius.md` | 10 | 按钮/输入框 |
| `radius.lg` | 14 | 卡片 |
| `radius.xl` | 20 | 弹窗/大卡片 |
| `radius.full` | 999 | 圆形/胶囊 |

### 4.4 阴影

所有阴影色使用主题的 `border` 色值派生：

| 令牌 | 定义 | 用途 |
|------|------|------|
| `shadowSm` | 0 1 2 0 rgba | 轻微抬升 |
| `shadowMd` | 0 4 12 -2 rgba | 卡片 |
| `shadowLg` | 0 12 32 -4 rgba | 弹窗/菜单 |

---

## 5. 图标系统

### 5.1 策略

所有图标使用 **@expo/vector-icons**，统一为 24dp outline 风格：
- Tab 栏: Ionicons
- 分类/功能图标: MaterialCommunityIcons
- 删除全部 `assets/icons/` 内的 46 个 PNG 图标

### 5.2 统一 Icon 组件

```tsx
// 统一入口，根据名前缀自动选择图标库
<Icon name="heart-outline" size={24} color={colors.primary} />
<Icon name="food" library="MaterialCommunityIcons" size={20} color={colors.textSecondary} />
```

### 5.3 图标映射表

| 场景 | 旧 PNG | 新矢量图标 |
|------|--------|------------|
| Tab: 分析 | `tab-analyze.png` | `Ionicons/analytics-outline` |
| Tab: 雷区 | `tab-minefield.png` | `Ionicons/flash-outline` |
| Tab: 仪表盘 | `tab-dashboard.png` | `Ionicons/grid-outline` |
| Tab: 我的 | `tab-profile-male.png` / `tab-profile-female.png` | `Ionicons/person-outline` |
| Tab: 更多 | `tab-more.png` | `Ionicons/ellipsis-horizontal-outline` |
| 更多: 动态 | `more-feed.png` | `Ionicons/globe-outline` |
| 更多: 记账 | `more-expense.png` | `Ionicons/wallet-outline` |
| 更多: 盲盒 | `more-blindbox.png` | `Ionicons/gift-outline` |
| 动态: 点赞 | `feed-heart.png` / `feed-heart-outline.png` | `Ionicons/heart` / `heart-outline` |
| 记账: 分类 | 所有11个 expense PNG | `MaterialCommunityIcons/*` |
| 盲盒: 礼物 | `blindbox-gift.png` | `Ionicons/gift-outline` |

---

## 6. 组件规范

### 6.1 卡片 (Card)

| 变体 | 用途 | 外观 |
|------|------|------|
| `elevated` | 默认 | bg=card, shadowMd, radius=lg |
| `outlined` | 次要内容 | bg=card, border=border, radius=lg, no shadow |
| `ghost` | 在色块上 | bg=transparent, border=none |
| `accent` | 强调场景 | 左侧 3px accent 色条 |

### 6.2 空状态 / 加载 / 错误 (新建)

| 组件 | 用途 | 组成 |
|------|------|------|
| `EmptyState` | 列表无数据 | 图标 + 标题 + 描述 + 可选操作按钮 |
| `ErrorState` | 加载失败 | 错误图标 + 错误信息 + 重试按钮 |
| `LoadingOverlay` | 全屏加载 | 半透明遮罩 + 旋转指示器 |
| `Toast` | 轻提示 | 底部弹出，自动消失，成功/错误/信息三态 |
| `Badge` | 计数标记 | 右上角小红点/数字 |
| `Avatar` | 头像 | 图片/文字首字母/默认三态，size 变体 |

### 6.3 按钮 (Button - 新建统一组件)

| 变体 | 填充 | 圆角 | 文字 |
|------|------|------|------|
| `primary` | bg=primary | radius=md | textWhite, button字体 |
| `secondary` | bg=bgSecondary | radius=md | textPrimary |
| `ghost` | bg=transparent | radius=md | primary |
| `danger` | bg=error | radius=md | textWhite |

---

## 7. 动效指南

### 7.1 动效原则

- 所有动效都有目的（引导注意/反馈操作/表达层次）
- 不为了动效而动效
- 持续时间: 200-300ms 标准, 400-500ms 强调

### 7.2 预设动效

| 名称 | 属性 | 曲线 | 时长 |
|------|------|------|------|
| `fadeIn` | opacity 0→1 | easeOut | 300ms |
| `slideUp` | translateY 20→0 + opacity 0→1 | spring(damping:15) | 400ms |
| `pressScale` | scale 1→0.96 | spring(damping:20) | 150ms |
| `tabSwitch` | scale 1→0.9→1 | spring | 200ms |
| `staggerDelay` | 每项递增 | — | 80ms/项 |

---

## 8. 状态规范

每个页面必须处理以下状态：

1. **加载态** — 骨架屏 (Skeleton) 或 LoadingOverlay
2. **内容态** — 正常数据展示
3. **空状态** — 友好的 EmptyState（不要只写"暂无数据"）
4. **错误态** — ErrorState 带重试按钮
5. **边缘态** — 网络超时、登录过期等特殊提示

---

## 9. 布局规范

- 页面基础边距: `spacing.xl` (24px) 水平
- 卡片内边距: `spacing.lg` (16px)
- 列表项间: `spacing.md` (12px)
- 区块间: `spacing.xxl` (32px)
- 安全区域: `useSafeAreaInsets()` 统一处理

---

## 附录: 当前 7 主题的 OKLCH 升级

### Coral (默认)
```diff
- primary: '#E8735A'
+ primary: oklch(62% 0.13 40) → #D4784A
```

### Aurora
```diff
- primary: '#5B9E8E'
+ primary: oklch(62% 0.07 170) → #5A9E8E
```

### Twilight
```diff
- primary: '#8B6BAE'
+ primary: oklch(58% 0.08 290) → #8A7EB8
```

### DawnGold
```diff
- primary: '#D4945A'
+ primary: oklch(68% 0.12 80) → #D4A04A
```

### OceanDeep
```diff
- primary: '#5A7E9E'
+ primary: oklch(55% 0.06 240) → #5A7E9E
```

### Sakura
```diff
- primary: '#DE8A9A'
+ primary: oklch(62% 0.08 10) → #DE8A9A
```

### Midnight (暗夜)
```diff
- primary: '#E88A6A'
+ primary: oklch(62% 0.13 40) → #D4784A
- bg: '#1A1A22' (冷灰)
+ bg: oklch(18% 0.02 50) → #1A1614 (暖黑)
```
