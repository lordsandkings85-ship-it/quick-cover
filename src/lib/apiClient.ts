const API_BASE = (
  (import.meta.env.VITE_API_URL as string | undefined)?.trim() || '/api/v1'
).replace(/\/+$/, '');

export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  offline?: boolean;
  status?: number;
  retryAfterSeconds?: number;
}

function extractErrorMessage(json: unknown, fallback: string): string {
  if (!json || typeof json !== 'object') return fallback;
  const obj = json as Record<string, unknown>;
  const err = obj.error as Record<string, unknown> | string | undefined;
  const raw =
    (err && typeof err === 'object' ? err.message : undefined) ??
    (typeof err === 'string' ? err : undefined) ??
    obj.message;
  if (Array.isArray(raw)) return raw.filter((m) => typeof m === 'string').join(' ');
  if (typeof raw === 'string' && raw.trim().length > 0) return raw;
  return fallback;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<ApiResult<T>> {
  const { token, headers, ...rest } = options;
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...rest,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(headers ?? {}),
      },
    });
    const contentType = res.headers?.get?.('content-type') || '';
    const isJson = contentType.includes('application/json');
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      // Static preview or Vite proxy with offline local backend returns non-JSON 404/5xx
      if (json === null && !isJson && (res.status === 404 || res.status >= 500)) {
        return {
          ok: false,
          offline: true,
          status: res.status,
          error: 'Backend API is not reachable. Operating on local browser state.',
        };
      }
      const errObj = json && typeof json === 'object' ? ((json as Record<string, unknown>).error as Record<string, unknown> | undefined) : undefined;
      const retryAfterSeconds =
        typeof errObj?.retryAfterSeconds === 'number' ? errObj.retryAfterSeconds : undefined;
      return {
        ok: false,
        status: res.status,
        retryAfterSeconds,
        error: extractErrorMessage(json, `Request failed (HTTP ${res.status}).`),
      };
    }
    return { ok: true, status: res.status, data: json as T };
  } catch {
    return {
      ok: false,
      offline: true,
      error: 'Backend API is not reachable. Operating on local browser state.',
    };
  }
}

/* -------------------------------------------------------------------------- */
/*  Public endpoint contracts                                                 */
/* -------------------------------------------------------------------------- */

export interface ContactPayload {
  fullName: string;
  email: string;
  mobile: string;
  subject: string;
  message: string;
  consent: boolean;
  /** Honeypot field — must stay empty for real users. */
  website?: string;
}

export interface ContactResponse {
  ticketRef: string;
  emailStatus: 'SENT' | 'NOT_CONFIGURED' | 'FAILED';
}

export interface TrackClaimPayload {
  claimRef: string;
  mobile: string;
}

export interface TrackedClaimTimelineEntry {
  status: string;
  label: string;
  note: string;
  at: string;
}

export interface TrackedClaim {
  claimRef: string;
  claimType: string;
  status: string;
  statusLabel: string;
  registeredAt: string;
  lastUpdatedAt: string;
  timeline: TrackedClaimTimelineEntry[];
  pendingDocuments: string[];
  supportContact: {
    email: string;
    note: string;
  };
}

export interface StaffUserInfo {
  id: string;
  phone: string;
  email: string | null;
  userType: string;
  roles: string[];
  permissions: string[];
}

export interface StaffLoginResponse {
  sessionId: string;
  accessToken: string;
  refreshToken: string;
  user: StaffUserInfo;
}

export const quickcoverApi = {
  baseUrl: API_BASE,
  healthCheck: () => apiRequest<{ status?: string }>('/health'),
  requestOtp: (phone: string) =>
    apiRequest<{ sent: boolean; expiresInSeconds: number }>('/auth/otp/request', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),
  verifyOtp: (phone: string, otp: string) =>
    apiRequest<{ accessToken: string; refreshToken: string }>('/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ phone, otp }),
    }),
  staffLogin: (identifier: string, password: string) =>
    apiRequest<StaffLoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  staffLogout: (token: string) =>
    apiRequest<{ revoked: boolean }>('/auth/logout', {
      method: 'POST',
      token,
    }),
  staffMe: (token: string) =>
    apiRequest<{ userId: string; userType: string; roles: string[]; permissions: string[] }>('/auth/me', {
      token,
    }),
  createQuote: (payload: {
    productCode: string;
    identifier: string;
    basePremiumInput: number;
    ncbPct?: number;
  }) =>
    apiRequest('/quotes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitContact: (payload: ContactPayload) =>
    apiRequest<ContactResponse>('/support/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  trackClaim: (payload: TrackClaimPayload) =>
    apiRequest<TrackedClaim>('/claims/track', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
