import type {
  AnswerResponse,
  Attempt,
  AttemptQuestion,
  AttemptSummary,
  Chapter,
  CreateAttemptBody,
  Exam,
  ProgressSummary,
  Session,
  User,
} from './types';

/**
 * URL gốc của API lấy từ biến môi trường lúc build (Vite). Để trống = cùng origin (/api).
 * Không hardcode localhost ở đây.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

// Access token chỉ giữ trong bộ nhớ (không localStorage) → giảm rủi ro XSS đánh cắp lâu dài.
let accessToken: string | null = null;
let sessionListener: ((s: Session | null) => void) | null = null;

export const onSessionChange = (fn: (s: Session | null) => void) => {
  sessionListener = fn;
  return () => {
    if (sessionListener === fn) sessionListener = null;
  };
};
const setSession = (s: Session | null) => {
  accessToken = s?.accessToken ?? null;
  sessionListener?.(s);
};

async function rawFetch<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.json !== undefined) headers.set('Content-Type', 'application/json');
  if (accessToken && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${accessToken}`);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/api${path}`, {
      ...init,
      headers,
      body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
      credentials: 'include', // gửi cookie refresh token (HttpOnly) tới /api/auth/*
    });
  } catch {
    throw new ApiError(0, 'network', 'Không kết nối được máy chủ. Kiểm tra mạng hoặc VITE_API_BASE_URL.');
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const e = data?.error;
    throw new ApiError(res.status, e?.code ?? 'http_error', e?.message ?? `Lỗi ${res.status}`, e?.details);
  }
  return data as T;
}

let refreshing: Promise<Session | null> | null = null;

async function doRefresh(): Promise<Session | null> {
  const attempt = () =>
    rawFetch<Session>('/auth/refresh', { method: 'POST', headers: { 'X-Requested-With': 'fetch' } });
  try {
    return await attempt();
  } catch (e) {
    // Tab khác vừa xoay token: chờ cookie mới rồi thử lại một lần.
    if (e instanceof ApiError && e.code === 'refresh_token_stale') {
      await new Promise((r) => setTimeout(r, 400));
      try {
        return await attempt();
      } catch {
        return null;
      }
    }
    if (e instanceof ApiError && e.status === 401) return null;
    throw e;
  }
}

/** Làm mới phiên bằng cookie; gộp các lời gọi đồng thời, khoá liên tab bằng Web Locks nếu có. */
export function refreshSession(): Promise<Session | null> {
  refreshing ??= (async () => {
    try {
      const s = navigator.locks ? await navigator.locks.request('toan11-refresh', doRefresh) : await doRefresh();
      setSession(s);
      return s;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

/** Gọi API có xác thực; tự refresh một lần khi gặp 401. */
async function request<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  try {
    return await rawFetch<T>(path, init);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401 && !path.startsWith('/auth/')) {
      const s = await refreshSession();
      if (s) return rawFetch<T>(path, init);
    }
    throw e;
  }
}

export const api = {
  async register(body: { email: string; password: string; displayName: string }) {
    const s = await rawFetch<Session>('/auth/register', { method: 'POST', json: body });
    setSession(s);
    return s;
  },
  async login(body: { email: string; password: string }) {
    const s = await rawFetch<Session>('/auth/login', { method: 'POST', json: body });
    setSession(s);
    return s;
  },
  async logout() {
    try {
      await rawFetch<void>('/auth/logout', { method: 'POST', headers: { 'X-Requested-With': 'fetch' } });
    } finally {
      setSession(null);
    }
  },
  me: () => request<{ user: User }>('/auth/me'),
  chapters: () => rawFetch<{ chapters: Chapter[] }>('/chapters'),
  exams: () => rawFetch<{ exams: Exam[] }>('/exams'),
  createAttempt: (body: CreateAttemptBody) => request<{ attempt: Attempt }>('/attempts', { method: 'POST', json: body }),
  listAttempts: (limit = 30) => request<{ attempts: AttemptSummary[] }>(`/attempts?limit=${limit}`),
  getAttempt: (id: string) => request<{ attempt: Attempt }>(`/attempts/${encodeURIComponent(id)}`),
  saveAnswer: (attemptId: string, questionId: number, response: AnswerResponse) =>
    request<{ question: AttemptQuestion }>(`/attempts/${encodeURIComponent(attemptId)}/answers/${questionId}`, {
      method: 'PUT',
      json: { response },
    }),
  submitAttempt: (attemptId: string, answers?: { questionId: number; response: AnswerResponse }[]) =>
    request<{ attempt: Attempt }>(`/attempts/${encodeURIComponent(attemptId)}/submit`, { method: 'POST', json: { answers } }),
  progress: () => request<ProgressSummary>('/progress/summary'),
};
