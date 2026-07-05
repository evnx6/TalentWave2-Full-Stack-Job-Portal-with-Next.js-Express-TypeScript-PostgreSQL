const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('tw_token');
}

interface RequestOptions extends RequestInit {
  token?: string;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const token = options.token ?? getToken();
  const headers: HeadersInit = {
    ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers ?? {}),
  };

  const res = await fetch(`${BASE}${endpoint}`, { ...options, headers });

  if (res.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('tw_token');
      localStorage.removeItem('tw_user');
      window.location.href = '/login';
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message ?? 'Request gagal.');
  }

  if (res.status === 204) return null as T;
  return res.json() as Promise<T>;
}

export const api = {
  get:    <T>(url: string, opts?: RequestOptions) =>
            request<T>(url, { method: 'GET', ...opts }),
  post:   <T>(url: string, body: unknown, opts?: RequestOptions) =>
            request<T>(url, { method: 'POST', body: JSON.stringify(body), ...opts }),
  put:    <T>(url: string, body: unknown, opts?: RequestOptions) =>
            request<T>(url, { method: 'PUT', body: JSON.stringify(body), ...opts }),
  patch:  <T>(url: string, body: unknown, opts?: RequestOptions) =>
            request<T>(url, { method: 'PATCH', body: JSON.stringify(body), ...opts }),
  delete: <T>(url: string, opts?: RequestOptions) =>
            request<T>(url, { method: 'DELETE', ...opts }),
  upload: <T>(url: string, formData: FormData, opts?: RequestOptions) =>
            request<T>(url, { method: 'POST', body: formData, ...opts }),
};