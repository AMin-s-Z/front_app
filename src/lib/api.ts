// src/lib/api.ts

// ----- Base -----
const BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

// توکن‌ها در localStorage
const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';

export function getAccess()  { return localStorage.getItem(ACCESS_KEY) || ''; }
export function getRefresh() { return localStorage.getItem(REFRESH_KEY) || ''; }
export function setTokens(access: string, refresh?: string | null) {
  if (access)  localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
}
export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

// ----- helpers -----
function buildUrl(path: string) {
  return path.startsWith('http') ? path : `${BASE}${path}`;
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefresh();
  if (!refresh) return null;
  try {
    const res = await fetch(`${BASE}/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.access) {
      setTokens(data.access, null);
      return data.access;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * http — درخواست عمومی با:
 *  - افزودن Authorization
 *  - هندل 401 و تلاش برای refresh و یکبار retry
 *  - بازگشت JSON اگر باشد
 */
export async function http<T = any>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const url = buildUrl(path);
  const token = getAccess();

  const headers: Record<string, string> = {
    ...(options.headers as any),
  };

  // اگر body JSON بود، هدر ست کن (به غیر از FormData)
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (!isForm) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(url, { ...options, headers });

  // اگر 401 → تلاش برای refresh سپس یکبار retry
  if (res.status === 401 && retry) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      const hdrs2: Record<string, string> = { ...(options.headers as any) };
      if (!isForm) hdrs2['Content-Type'] = hdrs2['Content-Type'] || 'application/json';
      hdrs2['Authorization'] = `Bearer ${newAccess}`;
      const res2 = await fetch(url, { ...options, headers: hdrs2 });
      if (!res2.ok) {
        const txt2 = await res2.text().catch(() => '');
        throw new Error(txt2 || res2.statusText);
      }
      const ct2 = res2.headers.get('content-type') || '';
      if (ct2.includes('application/json')) return res2.json();
      // @ts-ignore
      return null;
    } else {
      clearTokens();
      const txt = await res.text().catch(() => '');
      throw new Error(txt || 'Unauthorized');
    }
  }

  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(txt || res.statusText);
  }
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  // @ts-ignore
  return null;
}

// =================== AUTH ===================
export const loginApi = async (username: string, password: string) => {
  const data = await http<{ access: string; refresh: string }>('/token/', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  // ذخیره توکن‌ها
  setTokens(data.access, data.refresh);
  return data;
};

export const me = () =>
  http<{
    id: number;
    username: string;
    email: string;
    is_admin: boolean;
    is_staff?: boolean;
    profile?: { full_name?: string; phone?: string; avatar_url?: string };
  }>('/auth/me/');

export const registerUser = (payload: { username: string; email?: string; password: string }) =>
  http<{ id: number; username: string; email: string; is_staff: boolean }>('/auth/register/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });




export const changePassword = (payload: { old_password: string; new_password: string }) =>
  http('/auth/change_password/', {
    method: 'POST',
    body: JSON.stringify(payload),               // ← JSON واقعی
    headers: { 'Content-Type': 'application/json' },
  });

/**
 * updateProfile
 * اگر avatar_file بدهید → multipart ارسال می‌شود.
 * در غیر این صورت JSON.
 */
export const updateProfile = async (payload: {
  full_name?: string;
  phone?: string;
  email?: string;
  avatar_file?: File | null;
}) => {
  if (payload.avatar_file) {
    const fd = new FormData();
    if (payload.full_name !== undefined) fd.append('full_name', payload.full_name);
    if (payload.phone !== undefined) fd.append('phone', payload.phone);
    if (payload.email !== undefined) fd.append('email', payload.email);
    fd.append('avatar', payload.avatar_file);

    const token = getAccess();
    const res = await fetch(buildUrl('/auth/profile/'), {
      method: 'PATCH',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: fd,
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  }

  return http('/auth/profile/', {
    method: 'PATCH',
    body: JSON.stringify({
      full_name: payload.full_name,
      phone: payload.phone,
      email: payload.email,
    }),
  });
};

// =================== RESOURCES ===================
/**
 * نکته: برای کوئری استرینگ، می‌تونید '?ordering=name' یا '?search=...' بدهید.
 */
export const listBrands     = (qs = '') => http<any>(`/brands/${qs}`);
export const createBrand    = (name: string) => http(`/brands/`, { method: 'POST', body: JSON.stringify({ name }) });
export const deleteBrand    = (id: number) => http(`/brands/${id}/`, { method: 'DELETE' });

export const listCategories = (qs = '') => http<any>(`/categories/${qs}`);
export const createCategory = (name: string) => http(`/categories/`, { method: 'POST', body: JSON.stringify({ name }) });
export const deleteCategory = (id: number) => http(`/categories/${id}/`, { method: 'DELETE' });

export const listModels     = (qs = '') => http<any>(`/models/${qs}`);
export const createModel    = (payload: { model_name: string; brand: number; category: number }) =>
  http(`/models/`, { method: 'POST', body: JSON.stringify(payload) });
export const deleteModel    = (id: number) => http(`/models/${id}/`, { method: 'DELETE' });

// =================== PROBLEMS / STEPS ===================
export const listProblems = (qs = '') => http<any>(`/problems/${qs}`);
export const getProblem   = (id: number) =>
  http<{ id:number; title:string; appliance_model: { id:number; model_name:string; brand?:{id:number;name:string}; category?:{id:number;name:string} } }>(`/problems/${id}/`);

export const updateProblem = (id: number, payload: { title?: string; appliance_model?: number }) =>
  http(`/problems/${id}/`, { method: 'PATCH', body: JSON.stringify(payload) });

export const getFirstStep = (problemId: number) => http(`/problems/${problemId}/first_step/`);
export const getStep      = (stepId: number) => http(`/steps/${stepId}/`);
export const listSteps    = (qs = '') => http<any>(`/steps/${qs}`);

// =================== DASHBOARD / FLOWCHART (Admin) ===================
export const getDashboard  = () => http('/dashboard-data/');
export const getFlowchart  = (problemId: number) => http(`/problems/${problemId}/flowchart/`);
export const saveFlowchart = (problemId: number, payload: any) =>
  http(`/problems/${problemId}/flowchart/`, { method: 'POST', body: JSON.stringify(payload) });

// کمکی
export const logout = () => { clearTokens(); };
