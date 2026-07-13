// ── API Client ──
// Base fetch wrapper with auth token injection and error handling

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
}

class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

function getAuthToken(): string | null {
  try {
    const raw = sessionStorage.getItem('hris_session');
    if (!raw) return null;
    const session = JSON.parse(raw);
    return session.token ?? null;
  } catch {
    return null;
  }
}

/** Extract dev user info from mock session for backend dev headers.
 *  Maps mock user.employeeId (numeric) to actual employee code (e.g. EMP-0003)
 *  so the backend can resolve it to a real UUID. */
function getDevUser(): { userId?: string; employeeCode?: string } | null {
  try {
    const raw = sessionStorage.getItem('hris_session');
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session.user) return null;

    // Map mock user ID to employee code
    // Mock user IDs 1-10 map to EMP-0001 through EMP-0010
    const mockUserId = session.user.id;
    const mockEmpId = session.user.employeeId;
    const code = mockEmpId
      ? `EMP-${String(mockEmpId).padStart(4, '0')}`
      : undefined;

    return {
      userId: `dev-user-${mockUserId}`,
      employeeCode: code,
    };
  } catch {
    return null;
  }
}

function buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, params, ...fetchOptions } = options;

  const url = buildUrl(path, params);
  const token = getAuthToken();
  const devUser = getDevUser();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(fetchOptions.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Dev auth headers — only in local development
  if (import.meta.env.DEV && devUser) {
    if (devUser.userId) {
      headers['x-user-id'] = devUser.userId;
    }
    if (devUser.employeeCode) {
      headers['x-employee-code'] = devUser.employeeCode;
    }
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let errorData: unknown;
    try {
      errorData = await response.json();
    } catch {
      // no JSON body
    }

    const message =
      (errorData as { message?: string })?.message ||
      response.statusText ||
      'Request failed';

    throw new ApiError(response.status, message, errorData);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string, params?: Record<string, string | number | boolean | undefined>) =>
    request<T>(path, { method: 'GET', params }),

  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body }),

  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body }),

  delete: <T>(path: string) =>
    request<T>(path, { method: 'DELETE' }),
};

export { ApiError };
export type { RequestOptions };
