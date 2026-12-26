import type {
  ActivityEntry,
  AnalyticsSummary,
  BookingEntry,
  ErrorEvent,
  IntegrationItem,
  LoginEvent,
  MediaAsset,
  MessageEntry,
  NotificationEntry,
  SessionInfo,
  SiteCmsConfig,
} from './types.ts';

declare global {
  interface Window {
    supabase?: {
      createClient: (url: string, key: string) => SupabaseClientLike;
    };
  }
}

export interface SupabaseClientLike {
  auth: {
    getSession: () => Promise<{ data: { session: { access_token: string; user: { email?: string } } | null } }>;
    signInWithOAuth: (opts: { provider: 'google'; options?: { redirectTo?: string; queryParams?: Record<string, string> } }) => Promise<{ error: { message: string } | null }>;
    signInWithPassword: (creds: { email: string; password: string }) => Promise<{ data: { session: { access_token: string; user: { email?: string } } | null }; error: { message: string } | null }>;
    signOut: () => Promise<{ error: { message: string } | null }>;
    onAuthStateChange: (cb: (event: string, session: { access_token: string; user: { email?: string } } | null) => void) => { data: { subscription: { unsubscribe: () => void } } };
  };
}

export interface AuthConfigResponse {
  ownerEmailMasked: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  sessionTimeoutHours: number;
  allowEmailPasswordFallback: boolean;
}

export interface AuthSessionSummary {
  id: string;
  email: string;
  ip: string;
  createdAt: string;
  expiresAt: string;
  hasSupabaseSync: boolean;
}

export interface BootstrapResponse {
  config: SiteCmsConfig;
  media: MediaAsset[];
  bookings: BookingEntry[];
  messages: MessageEntry[];
  activities: ActivityEntry[];
  notifications: NotificationEntry[];
  logins: LoginEvent[];
  errors: ErrorEvent[];
  sessions: SessionInfo[];
  integrations: IntegrationItem[];
  dbStatus: {
    serverStore: string;
    serverStoreEvents: number;
    serverStoreSizeKb: number;
    supabase: 'connected' | 'requires_rls_or_session' | 'error';
    supabaseHost: string;
    ownerEmail: string;
  };
  health: {
    siteStatus: string;
    uptimeSeconds: number;
    nodeVersion: string;
    memoryMb: number;
    analyticsEnabled: boolean;
    publishedServices: number;
    publishedPages: number;
    seoConfiguredPages: number;
  };
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('X-Requested-With', 'satw-admin');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const resp = await fetch(path, {
    ...init,
    headers,
    credentials: 'include',
  });
  const text = await resp.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!resp.ok) {
    const msg =
      typeof data === 'object' && data !== null && 'error' in data
        ? String((data as { error: string }).error)
        : `Request failed (${resp.status})`;
    throw new ApiError(resp.status, msg);
  }
  return data as T;
}

let cachedSupabase: SupabaseClientLike | null = null;
export function getSupabaseClient(url: string, key: string): SupabaseClientLike | null {
  if (cachedSupabase) return cachedSupabase;
  if (typeof window !== 'undefined' && window.supabase?.createClient) {
    cachedSupabase = window.supabase.createClient(url, key);
    return cachedSupabase;
  }
  return null;
}

export const adminApi = {
  getAuthConfig: () => request<AuthConfigResponse>('/api/admin/auth/config'),
  getMe: () => request<{ authenticated: boolean; session?: AuthSessionSummary; ownerProfile?: SiteCmsConfig['ownerProfile'] }>('/api/admin/auth/me'),
  createSession: (accessToken: string) =>
    request<{ ok: boolean; session: AuthSessionSummary; ownerProfile: SiteCmsConfig['ownerProfile'] }>('/api/admin/auth/session', {
      method: 'POST',
      body: JSON.stringify({ accessToken }),
    }),
  demoLogin: (username: string, password: string) =>
    request<{ ok: boolean; session: AuthSessionSummary; ownerProfile: SiteCmsConfig['ownerProfile'] }>('/api/admin/auth/demo', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request<{ ok: boolean }>('/api/admin/auth/logout', { method: 'POST' }),
  bootstrap: () => request<BootstrapResponse>('/api/admin/bootstrap'),
  getAnalytics: (range: string, from?: string, to?: string) => {
    const qs = new URLSearchParams({ range });
    if (from) qs.set('from', from);
    if (to) qs.set('to', to);
    return request<AnalyticsSummary>(`/api/admin/analytics?${qs.toString()}`);
  },
  saveConfig: (config: SiteCmsConfig, auditSection = 'Website configuration') =>
    request<{ ok: boolean; config: SiteCmsConfig; supabaseSynced: boolean }>('/api/admin/config', {
      method: 'PUT',
      headers: { 'X-Audit-Section': auditSection },
      body: JSON.stringify(config),
    }),
  saveSection: <K extends keyof SiteCmsConfig>(section: K, value: SiteCmsConfig[K]) =>
    request<{ ok: boolean; config: SiteCmsConfig; supabaseSynced: boolean }>(`/api/admin/config/${String(section)}`, {
      method: 'PATCH',
      body: JSON.stringify({ value }),
    }),
  uploadMedia: (name: string, dataUrl: string, type: MediaAsset['type']) =>
    request<{ ok: boolean; asset: MediaAsset }>('/api/admin/media/upload', {
      method: 'POST',
      body: JSON.stringify({ name, dataUrl, type }),
    }),
  addMediaLink: (name: string, url: string, type: MediaAsset['type']) =>
    request<{ ok: boolean; asset: MediaAsset }>('/api/admin/media/link', {
      method: 'POST',
      body: JSON.stringify({ name, url, type }),
    }),
  deleteMedia: (id: string) => request<{ ok: boolean }>(`/api/admin/media/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  updateBookingStatus: (id: string, status: BookingEntry['status']) =>
    request<{ ok: boolean }>(`/api/admin/bookings/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteBooking: (id: string) => request<{ ok: boolean }>(`/api/admin/bookings/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  updateMessageStatus: (id: string, status: MessageEntry['status']) =>
    request<{ ok: boolean }>(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteMessage: (id: string) => request<{ ok: boolean }>(`/api/admin/messages/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  markAllNotificationsRead: () => request<{ ok: boolean }>('/api/admin/notifications/read-all', { method: 'POST' }),
  deleteNotification: (id: string) => request<{ ok: boolean }>(`/api/admin/notifications/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  revokeSession: (id: string) => request<{ ok: boolean }>(`/api/admin/sessions/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  revokeOtherSessions: () => request<{ ok: boolean; removed: number }>('/api/admin/sessions/revoke-others', { method: 'POST' }),
  changePassword: (newPassword: string) =>
    request<{ ok: boolean }>('/api/admin/password', {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    }),
  getBackup: () => request<Record<string, unknown>>('/api/admin/backup'),
  restoreBackup: (payload: Record<string, unknown>) =>
    request<{ ok: boolean; config: SiteCmsConfig }>('/api/admin/restore', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  resetConfig: () =>
    request<{ ok: boolean; config: SiteCmsConfig }>('/api/admin/reset', {
      method: 'POST',
      body: JSON.stringify({ mode: 'config' }),
    }),
  clearLogs: (target: 'errors' | 'activities' | 'logins') =>
    request<{ ok: boolean }>(`/api/admin/logs/clear?target=${encodeURIComponent(target)}`, { method: 'DELETE' }),
  getRlsSql: () => request<{ sql: string }>('/api/admin/rls-sql'),
};
