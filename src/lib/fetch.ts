// src/lib/fetch.ts
const BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

function getAccess() { return localStorage.getItem('access_token'); }
function getRefresh() { return localStorage.getItem('refresh_token'); }
function setAccess(t: string) { localStorage.setItem('access_token', t); }
function clearAuth() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
}

async function tryRefresh(): Promise<boolean> {
  const refresh = getRefresh();
  if (!refresh) return false;
  try {
    const r = await fetch(`${BASE}/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh })
    });
    if (!r.ok) return false;
    const data = await r.json();
    if (data?.access) {
      setAccess(data.access);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function http<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const token = getAccess();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as any),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const doFetch = () => fetch(url, { ...options, headers });

  let res = await doFetch();

  // اگر 401 و قابل رفرش بود
  if (res.status === 401) {
    const text = await res.clone().text().catch(() => '');
    const looksExpired = text.includes('token_not_valid') || text.includes('Token is expired');
    if (looksExpired) {
      const refreshed = await tryRefresh();
      if (refreshed) {
        const newHeaders = { ...headers, Authorization: `Bearer ${getAccess()}` };
        res = await fetch(url, { ...options, headers: newHeaders });
      } else {
        clearAuth();
      }
    }
  }

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || res.statusText);
  }

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  // @ts-ignore
  return null;
}
