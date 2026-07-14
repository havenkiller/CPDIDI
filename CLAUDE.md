# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**CPdidi (情侣滴滴)** — A couples relationship management app (Expo SDK 57 / React Native 0.86 / iOS + Android + Web).

Core features: AI-powered conflict analysis (DeepSeek), relationship health dashboard, blind box punishments, expense splitting, anniversary tracking, anonymous social feed.

## Tech Stack

- **Frontend:** Expo SDK ~57.0.4, React Native 0.86.0, React 19.2.3, TypeScript 6.0
- **Navigation:** @react-navigation/native-stack v7 + @react-navigation/bottom-tabs v7
- **Icons:** @expo/vector-icons (Ionicons + MaterialCommunityIcons) — all custom PNGs migrated to vector
- **Fonts:** Outfit (headings) + DM Sans (body) via @expo-google-fonts
- **Backend:** Python FastAPI 0.115, SQLAlchemy 2.0, MySQL, JWT auth, DeepSeek API
- **Styling:** StyleSheet.create() + centralized theme system with OKLCH color space

## Quick Start

```bash
# Frontend
npm install
npx expo start              # Dev server (port 8081)
npx expo start --web        # Web dev mode (port 5174)
npx expo export --platform web  # Production web build → dist/

# Backend
cd backend && pip install -r requirements.txt
cd backend && uvicorn main:app --reload --port 8002
```

## Ports & Network Configuration

| Service | Address | Port | Source |
|---------|---------|------|--------|
| MySQL Database | 127.0.0.1 | 3306 | `backend/config.py` → `DB_HOST`/`DB_PORT` |
| Backend API (uvicorn) | localhost | 8002 | CLI `--port 8002` (not hardcoded in code) |
| Expo Web Dev Server | localhost | 5174 | `app.json` → `extra.webPort` |
| Expo Dev Server (metro) | localhost | 8081 | Expo default (`npx expo start`) |
| Expo Go (mobile) | exp://localhost | 19000 | Referenced in CORS config |
| SMTP Email | smtp.qq.com | 587 | `backend/config.py` → `EMAIL_SMTP_PORT` |

### CORS Configuration

**Defined in:** `backend/config.py` → `CORS_ORIGINS`

**Currently allowed origins:**
- `http://localhost:5174` — Expo Web dev
- `http://localhost:8002` — Backend self (safe no-op)
- `exp://localhost:19000` — Expo Go mobile

**⚠️ Known CORS gaps:**
- `http://10.0.2.2:8002` — Android emulator (POST requests with JSON will be CORS-blocked)
- `http://localhost:8081` — Default Expo dev server port (not in allowlist)
- No production origins configured yet

### API Base URL Behavior

**Defined in:** `src/services/api.ts`

```typescript
const API_BASE = Platform.OS === 'web'
  ? 'http://localhost:8002'     // ✅ Web — works
  : 'http://10.0.2.2:8002';     // ❌ Android-only — breaks on iOS
```

The `else` branch hardcodes `10.0.2.2` (Android emulator host). iOS simulator needs `localhost`, iOS devices need the network IP. **All API calls fail on iOS devices** as a result. This is known tech debt.

## External Dependencies & Sources

### Frontend (npm registry — all from `package.json`)

**Framework:** Expo SDK ~57.0.4, React Native 0.86.0, React 19.2.3, react-dom, react-native-web
**Navigation:** @react-navigation/native v7, bottom-tabs v7, native-stack v7
**Utilities:** expo-font, expo-status-bar, expo-image-picker, expo-file-system, @react-native-async-storage/async-storage, react-native-safe-area-context, react-native-screens

### Fonts

| Font | Role | Source |
|------|------|--------|
| **Outfit** (Regular/SemiBold/Bold) | Headings | Google Fonts via `@expo-google-fonts/outfit` npm package |
| **DM Sans** (Regular/Medium/Bold) | Body text | Google Fonts via `@expo-google-fonts/dm-sans` npm package |

Fonts are loaded in `App.tsx` via `useFonts()`. Font name strings (e.g. `'Outfit-Regular'`) must exactly match the keys in App.tsx and the `Platform.select()` entries in `src/theme/typography.ts`.

**Note:** `assets/fonts/` has redundant local copies of Outfit (.ttf + .woff2) that aren't used by the app — the npm packages handle font loading.

### Icons

All icons via `@expo/vector-icons` which wraps `react-native-vector-icons`:
- **Ionicons** — Tab bar, general UI chrome
- **MaterialCommunityIcons** — Category icons (expenses, feed)

Unified entry point: `<Icon>` component in `src/utils/icons.tsx`.

**Note:** `assets/icons/` contains 44 deprecated PNG files (legacy — all migrated to vector). `assets/icons-backup/` has 6 backup copies.

### Backend (PyPI — all from `requirements.txt`)

FastAPI 0.115, uvicorn 0.34, SQLAlchemy 2.0, PyMySQL 1.1, aiomysql 0.2, python-jose 3.3 (JWT), passlib[bcrypt] 1.7 (password hashing), httpx 0.28 (DeepSeek API client), pydantic-settings 2.7 (env config), apscheduler 3.10 (background tasks), python-multipart, alembic 1.14 (scaffolded but unused)

### AI API Services

| Service | Status | Endpoint | Model |
|---------|--------|----------|-------|
| **DeepSeek** | ✅ Active | `api.deepseek.com/v1/chat/completions` | `deepseek-chat` |
| **MiniMax** | ❌ Configured, **never used** | URL defaults to `""` in code | N/A |

MiniMax API key exists in `backend/.env` and config fields exist in `config.py`, but **zero source files import or call MiniMax**. This is dead config — the integration was never completed.

### Database

Local MySQL at `127.0.0.1:3306`, database name `cpdidi`. Managed by SQLAlchemy 2.0 with connection pooling (pool_size=10, max_overflow=20). Tables auto-created on startup via `Base.metadata.create_all()`.

### Email

Direct SMTP to `smtp.qq.com:587` with TLS. No third-party email API (SendGrid, Mailgun, etc.).

---

## Backend API Reference

All endpoints prefixed with `/api`. Authentication: JWT Bearer token in `Authorization` header (exceptions noted).

### Auth (`/api/auth/`)
| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/auth/register` | Register with email + verification code | No |
| POST | `/api/auth/login` | Login (email or nickname) | No |
| POST | `/api/auth/send-code` | Send 6-digit verification code email | No |
| POST | `/api/auth/verify-code` | Verify a verification code | No |
| POST | `/api/auth/reset-password` | Reset password with code | No |
| POST | `/api/auth/lookup-account` | Find account by nickname/email | No |
| GET | `/api/auth/me` | Get current user profile | Yes |
| PUT | `/api/auth/profile` | Update profile (MBTI, zodiac, gender, partner info) | Yes |

### Conflicts (`/api/conflicts/`)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/conflicts/analyze` | AI analyze conflict (no save) |
| POST | `/api/conflicts/analyze-with-image` | Analyze + screenshot (no save — screenshot feature incomplete) |
| POST | `/api/conflicts/save` | Save analysis to "minefield" |
| GET | `/api/conflicts` | List user's conflicts |
| GET | `/api/conflicts/{id}` | Get single conflict detail |
| DELETE | `/api/conflicts/{id}` | Delete a conflict |
| POST | `/api/conflicts/{id}/rate` | Rate "correct" or "incorrect" |
| POST | `/api/conflicts/{id}/share` | Share to feed (requires "correct" rating first) |

### Punishments (`/api/punishments/`)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/punishments/draw` | Draw AI-generated punishment for a conflict |
| PUT | `/api/punishments/{id}/complete` | Mark punishment as completed |
| GET | `/api/punishments` | List punishment history |

### Partner (`/api/partner/`)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/partner/invite` | Generate invite code |
| POST | `/api/partner/bind` | Bind partner via invite code |
| GET | `/api/partner/status` | Get partner info |

### Reports (`/api/reports/`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/reports/dashboard` | Dashboard aggregate data (score, tags, patterns) |
| GET | `/api/reports/weekly` | Get current weekly report (if generated) |
| POST | `/api/reports/generate` | Generate AI weekly report |

### Feed (`/api/feed/`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/feed` | Public feed (shared analyses + posts) |
| DELETE | `/api/feed/{sharedId}` | Delete own shared analysis |
| POST | `/api/feed/{sharedId}/like` | Toggle like |
| POST | `/api/feed/posts` | Create text post |
| DELETE | `/api/feed/posts/{postId}` | Delete own post |

### Expenses (`/api/expenses/`)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/expenses` | Create expense (split: full/aa/custom) |
| GET | `/api/expenses` | List expenses (filter by category/month) |
| GET | `/api/expenses/summary` | Monthly summary |
| DELETE | `/api/expenses/{id}` | Delete expense |

### Anniversaries (`/api/anniversaries/`)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/anniversaries` | Create anniversary |
| GET | `/api/anniversaries` | List all anniversaries |
| GET | `/api/anniversaries/next` | Get next upcoming anniversary |
| DELETE | `/api/anniversaries/{id}` | Delete anniversary |

### Health
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check → `{"status": "ok"}` |

---

## Database Schema (12 ORM Models)

All in `backend/models/`. Tables auto-created at startup (no Alembic migrations used — alembic installed but never set up).

| Model | Table | Key Fields |
|-------|-------|------------|
| **User** | `users` | id, nickname, email, password_hash, is_verified, mbti, zodiac, gender, partner_mbti/zodiac/gender, partner_id |
| **Conflict** | `conflicts` | id, user_id, title/description, self/partner MBTI/zodiac/gender, screenshot_url, analysis_raw (JSON), root_cause, apology_focus, action_tips, tags (JSON), is_shared |
| **Punishment** | `punishments` | id, conflict_id, creator_id, punishment_type (action/gift/other), content, status (pending/completed) |
| **Report** | `reports` | id, user_id, report_type (weekly/monthly), period_start/end, summary, metrics (JSON) |
| **VerificationCode** | `verification_codes` | id, email, code (6-digit), purpose (register/reset_password), is_used, expires_at |
| **InviteCode** | `invite_codes` | id, code (8-char), creator_id, expires_at |
| **ConflictRating** | `conflict_ratings` | id, conflict_id, user_id, rating (correct/incorrect). UNIQUE(conflict_id, user_id) |
| **SharedAnalysis** | `shared_analyses` | id, conflict_id (unique), user_id, share_type (anonymous/nickname), description_truncated, root_cause, tags (JSON), like_count |
| **ShareLike** | `share_likes` | id, shared_analysis_id, user_id. UNIQUE(shared_analysis_id, user_id) |
| **Expense** | `expenses` | id, user_id, partner_id, title, split_mode (full/aa/custom), total_amount, my_share, partner_share, category, expense_date, partner_visible, note |
| **Anniversary** | `anniversaries` | id, user_id, name, original_date, reminder_days |
| **FeedPost** | `feed_posts` | id, user_id, content, created_at |

---

## Environment Variables

**File location:** `backend/.env` (NOT project root — `pydantic-settings` resolves relative to working directory)

| Variable | Purpose | Notes |
|----------|---------|-------|
| `DB_HOST` | MySQL host | Default: `127.0.0.1` |
| `DB_PORT` | MySQL port | Default: `3306` |
| `DB_USER` | MySQL user | Default: `root` |
| `DB_PASSWORD` | MySQL password | ⚠️ Default differs from .env override |
| `DB_NAME` | MySQL database | Default: `cpdidi` |
| `JWT_SECRET` | HS256 signing key | 72-hour token expiry |
| `DEEPSEEK_API_KEY` | DeepSeek API key | Model: `deepseek-chat` |
| `DEEPSEEK_API_URL` | DeepSeek endpoint | Hardcoded default in config.py |
| `DEEPSEEK_MODEL` | Model name | Default: `deepseek-chat` |
| `MINIMAX_API_KEY` | MiniMax API key | ⚠️ **Not used in any code** |
| `MINIMAX_API_URL` | MiniMax endpoint | Default: `""` — **integration incomplete** |
| `EMAIL_SMTP_HOST` | SMTP server | smtp.qq.com |
| `EMAIL_SMTP_PORT` | SMTP port | 587 (TLS) |
| `EMAIL_SMTP_USER` | SMTP login | QQ email address |
| `EMAIL_SMTP_PASSWORD` | SMTP password / app password | ⚠️ Sensitive |
| `EMAIL_FROM` | Sender address | QQ email address |
| `EMAIL_USE_TLS` | Use TLS | `true` |

---

## Architecture

```
App.tsx                     # Root: ThemeProvider → SafeAreaProvider → AppNavigator
src/
├── theme/                  # Design system (9 files)
│   ├── oklch.ts            # OKLCH color utilities
│   ├── types.ts            # ThemeColors (47 tokens), ThemeName (7), Theme
│   ├── themes.ts           # 7 OKLCH palettes
│   ├── tokens.ts           # Static design tokens (spacing/radius/shadows)
│   ├── typography.ts       # 12-style factory (Outfit + DM Sans)
│   ├── globalStyles.ts     # Reusable layout utility styles
│   ├── animations.ts       # Shared animation presets + hooks
│   ├── ThemeContext.tsx     # Theme provider + useColors() hook
│   └── index.ts            # Public barrel API
├── components/             # Shared UI components
│   ├── Card.tsx            # elevated | outlined | ghost variants
│   ├── Button.tsx          # primary | secondary | ghost | danger + loading
│   ├── EmptyState.tsx      # Icon + title + description + optional action
│   ├── ErrorState.tsx      # Error message + retry button
│   ├── Badge.tsx           # Count + dot badges
│   ├── Avatar.tsx          # Image / initials / fallback
│   ├── Skeleton            # Loading skeletons
│   ├── SwipeableRow        # Swipe-to-delete
│   └── FeedCard            # Social feed card
├── screens/                # 10 app pages (see file tree for details)
├── navigation/             # AppNavigator: AuthGate → MainTabs (5 tabs) + MoreStack
├── services/api.ts         # Fetch wrapper (JWT injection, all endpoints)
├── utils/icons.tsx         # Unified <Icon> component
├── utils/date.ts           # Date formatting
├── utils/components.tsx    # ResultBlock, GenderToggle
├── constants.ts            # TAG_COLORS, TAG_BAR_COLORS
└── rule/CLAUDE.md          # Additional coding behavior guidelines

backend/
├── main.py                 # CORS, routers, startup
├── config.py               # Environment config
├── database.py             # SQLAlchemy engine + session
├── models/                 # 12 ORM models
├── schemas/                # Pydantic request/response models
├── routers/                # 8 route modules (auth, conflicts, punishments, etc.)
└── services/               # DeepSeek API, AI prompts, email service
```

---

## Development Gotchas

| # | Issue | Location | Impact | Priority |
|---|-------|----------|--------|----------|
| 1 | **Font name mismatch risk** — typography.ts font family strings must match App.tsx `useFonts` keys exactly, or all text falls back to system fonts | `src/theme/typography.ts` + `App.tsx` | Cosmetic — text becomes system font | Medium |
| 2 | **iOS API calls always fail** — api.ts hardcodes `10.0.2.2` for non-web, which only works on Android emulator | `src/services/api.ts:3-5` | All API calls on iOS devices | High |
| 3 | **.env in wrong location** — pydantic-settings looks for `.env` relative to CWD. Must run `uvicorn` from `backend/` | `backend/config.py` | Service fails to start if CWD is wrong | Medium |
| 4 | **Duplicate font files** — `assets/fonts/` has local .ttf/.woff2 copies that aren't used by the app | `assets/fonts/` | ~170KB wasted space | Low |
| 5 | **MiniMax key is dead config** — API key exists in .env and config defines fields, but zero code uses it | `backend/.env` + `config.py` | Misleading config, exposed key | Medium |
| 6 | **DESIGN.md font section stale** — Shows `require()` loading but `App.tsx` uses `@expo-google-fonts` npm packages | `DESIGN.md` | Confusing for new developers | Low |
| 7 | **Color token count mismatch** — CLAUDE.md says "33 tokens" but actual `ThemeColors` interface has 47 | `CLAUDE.md` vs `src/theme/types.ts` | Outdated documentation | Low |
| 8 | **Extra coding guidelines** — `rule/CLAUDE.md` has additional behavioral rules (simplicity, surgical changes, goal-driven execution) | `rule/CLAUDE.md` | Refer to it alongside this file | Note |

---

## Design System

- **Color:** OKLCH space, 47 tokens per theme, 7 themes. Use `useColors()` hook.
- **Typography:** Outfit (headings, 400/600/700) + DM Sans (body, 400/500/700). Use `createTypography(colors)`.
- **Spacing:** 8px grid: xs(4)/sm(8)/md(12)/lg(16)/xl(24)/xxl(32)/xxxl(48)/xxxxl(64)
- **Radius:** sm(6)/md(10)/lg(14)/xl(20)/full(999)
- **Shadows:** 3 levels (sm/md/lg) — dynamic shadowColor from theme
- **Icons:** All through unified `<Icon name="..." library="..." />` component
- **Motion:** Shared presets in `animations.ts` — useFadeIn, useSlideUp, usePressScale hooks

---

## Key Patterns

- **Theme integration:** `const colors = useColors()` + `const typo = createTypography(colors)` at top of every screen
- **State handling:** Every screen handles loading (Skeleton), empty (EmptyState), error (ErrorState), and content states
- **Icons:** Always use `<Icon>` from `../utils/icons` — never direct Ionicons/MaterialCommunityIcons JSX
- **Cards:** Use `<Card variant="elevated"|"outlined"|"ghost">` instead of inline View containers
- **Buttons:** Use `<Button variant="primary"|"secondary"|"ghost"|"danger">` with built-in loading/disabled
- **API calls:** Through `src/services/api.ts` which handles JWT token injection

---

## Important Rules

- Read exact versioned Expo docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code (Expo SDK 57 has breaking changes from earlier versions)
- All text styles use the `createTypography` factory — no manual fontSize/fontWeight/color in styles
- All colors come from `useColors()` — no hardcoded hex values in components (exception: semantic TAG_COLORS in constants.ts)
- Key files: DESIGN.md (design system source of truth), rule/CLAUDE.md (coding guidelines)
- See also: `rule/CLAUDE.md` for additional coding behavior guidelines (think-before-coding, simplicity-first, surgical changes, goal-driven execution)
