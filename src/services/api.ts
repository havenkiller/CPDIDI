import { Platform } from 'react-native';

const API_BASE = Platform.OS === 'web'
  ? 'http://localhost:8002'
  : 'http://10.0.2.2:8002'; // Android emulator

let authToken: string | null = null;

export function setToken(token: string | null) {
  authToken = token;
}

export function getToken(): string | null {
  return authToken;
}

async function request<T>(
  method: string,
  path: string,
  body?: any,
  isFormData?: boolean,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

// ===== Auth =====
export const auth = {
  register: (data: { nickname: string; email: string; password: string; verification_code: string; mbti?: string; zodiac?: string; gender?: string }) =>
    request<{ access_token: string; user_id: number }>('POST', '/api/auth/register', data),

  login: (data: { email: string; password: string }) =>
    request<{ access_token: string; user_id: number }>('POST', '/api/auth/login', data),

  getProfile: () =>
    request<{ id: number; nickname: string; email: string; mbti: string | null; zodiac: string | null; gender: string | null; partner_mbti: string | null; partner_zodiac: string | null; partner_gender: string | null; partner_id: number | null }>('GET', '/api/auth/me'),

  updateProfile: (data: { nickname?: string; mbti?: string; zodiac?: string; gender?: string; partner_mbti?: string; partner_zodiac?: string; partner_gender?: string }) =>
    request('PUT', '/api/auth/profile', data),

  lookupAccount: (account: string) =>
    request<{ nickname: string; email_masked: string; email_full: string }>('POST', '/api/auth/lookup-account', { account }),

  sendCode: (email: string, purpose: 'register' | 'reset_password') =>
    request<{ message: string }>('POST', '/api/auth/send-code', { email, purpose }),

  verifyCode: (email: string, code: string, purpose: 'register' | 'reset_password') =>
    request<{ verified: boolean }>('POST', '/api/auth/verify-code', { email, code, purpose }),

  resetPassword: (email: string, code: string, newPassword: string) =>
    request<{ message: string }>('POST', '/api/auth/reset-password', { email, code, new_password: newPassword }),
};

// ===== Punishments =====
export const punishments = {
  draw: (conflictId: number) =>
    request<{ id: number; punishment_type: string; content: string; status: string }>(
      'POST', `/api/punishments/draw?conflict_id=${conflictId}`,
    ),

  complete: (id: number) =>
    request<{ id: number; punishment_type: string; content: string; status: string }>(
      'PUT', `/api/punishments/${id}/complete`,
    ),

  list: () =>
    request<Array<{ id: number; conflict_id: number; punishment_type: string; content: string; status: string; created_at: string }>>(
      'GET', '/api/punishments',
    ),
};

// ===== Partner =====
export const partner = {
  invite: () =>
    request<{ invite_code: string; expires_in: number }>('POST', '/api/partner/invite'),

  bind: (inviteCode: string) =>
    request<{ message: string; partner_id: number }>('POST', '/api/partner/bind', { invite_code: inviteCode }),

  status: () =>
    request<{ id: number; nickname: string; mbti: string | null; zodiac: string | null; gender: string | null } | null>(
      'GET', '/api/partner/status',
    ),
};

// ===== Reports =====
export const reports = {
  dashboard: () =>
    request<{
      total_conflicts: number;
      this_week: number;
      this_month: number;
      top_tags: Array<{ tag: string; count: number }>;
      health_score: number;
      repeated_patterns: Array<{ tag: string; count: number }>;
      latest_analysis: any;
    }>('GET', '/api/reports/dashboard'),

  weekly: () =>
    request<any>('GET', '/api/reports/weekly'),

  generateReport: () =>
    request<any>('POST', '/api/reports/generate'),
};
export const conflicts = {
  analyze: (data: {
    description: string;
    self_mbti?: string;
    self_zodiac?: string;
    self_gender?: string;
    partner_mbti?: string;
    partner_zodiac?: string;
    partner_gender?: string;
  }) =>
    request<{ id: number; root_cause: string; apology_focus: string; action_tips: string; tags: string[] }>(
      'POST', '/api/conflicts/analyze', data,
    ),

  analyzeWithImage: (formData: FormData) =>
    request<{ id: number; root_cause: string; apology_focus: string; action_tips: string; tags: string[] }>(
      'POST', '/api/conflicts/analyze-with-image', formData, true,
    ),

  save: (data: {
    description: string;
    self_mbti?: string; self_zodiac?: string; self_gender?: string;
    partner_mbti?: string; partner_zodiac?: string; partner_gender?: string;
    root_cause: string; apology_focus: string; action_tips: string;
  }) =>
    request<{ id: number; root_cause: string; apology_focus: string; action_tips: string; tags: string[] }>(
      'POST', '/api/conflicts/save', data,
    ),

  delete: (id: number) =>
    request<{ message: string }>('DELETE', `/api/conflicts/${id}`),

  list: () =>
    request<Array<{ id: number; title: string | null; description: string; tags: string[]; created_at: string }>>(
      'GET', '/api/conflicts',
    ),

  get: (id: number) =>
    request<any>('GET', `/api/conflicts/${id}`),
};

// ===== Ratings & Sharing =====
export const ratings = {
  rate: (conflictId: number, rating: 'correct' | 'incorrect') =>
    request<{ id: number; conflict_id: number; rating: string; message: string }>(
      'POST', `/api/conflicts/${conflictId}/rate`, { rating },
    ),

  share: (conflictId: number, shareType: 'anonymous' | 'nickname', descriptionTruncated?: string) =>
    request<{ id: number; message: string }>(
      'POST', `/api/conflicts/${conflictId}/share`, { share_type: shareType, description_truncated: descriptionTruncated },
    ),
};

// ===== Feed =====
export const feed = {
  list: (page: number = 1) =>
    request<Array<{
      id: number; post_type: string; user_id?: number;
      share_type?: string; nickname: string | null;
      content?: string | null;
      description_truncated?: string | null; root_cause?: string;
      tags: string[]; like_count: number; has_liked: boolean; created_at: string;
    }>>('GET', `/api/feed?page=${page}`),

  toggleLike: (sharedId: number) =>
    request<{ liked: boolean; like_count: number }>('POST', `/api/feed/${sharedId}/like`),

  delete: (sharedId: number) =>
    request<{ message: string }>('DELETE', `/api/feed/${sharedId}`),

  createPost: (content: string) =>
    request<{
      id: number; post_type: string; user_id: number;
      nickname: string | null; content: string;
      like_count: number; has_liked: boolean; created_at: string;
    }>('POST', '/api/feed/posts', { content }),

  deletePost: (postId: number) =>
    request<{ message: string }>('DELETE', `/api/feed/posts/${postId}`),
};

// ===== Expenses =====
export const expenses = {
  create: (data: { title: string; total_amount: number; split_mode: 'full' | 'aa' | 'custom'; my_share?: number; partner_share?: number; category?: string; expense_date?: string; partner_visible?: boolean; note?: string }) =>
    request<any>('POST', '/api/expenses', data),

  list: (category?: string, month?: string) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (month) params.append('month', month);
    const qs = params.toString();
    return request<Array<any>>('GET', `/api/expenses${qs ? '?' + qs : ''}`);
  },

  summary: (month?: string) => {
    const params = month ? `?month=${month}` : '';
    return request<any>('GET', `/api/expenses/summary${params}`);
  },

  delete: (id: number) =>
    request<{ message: string }>('DELETE', `/api/expenses/${id}`),
};

// ===== Anniversaries =====
export const anniversaries = {
  create: (data: { name: string; date: string; reminder_days?: number }) =>
    request<any>('POST', '/api/anniversaries', data),

  list: () =>
    request<Array<{
      id: number; name: string; original_date: string;
      days_since: number; next_date: string; days_until: number; reminder_days: number;
    }>>('GET', '/api/anniversaries'),

  next: () =>
    request<{
      id: number; name: string; original_date: string;
      days_since: number; next_date: string; days_until: number;
    } | null>('GET', '/api/anniversaries/next'),

  delete: (id: number) =>
    request<{ message: string }>('DELETE', `/api/anniversaries/${id}`),
};
