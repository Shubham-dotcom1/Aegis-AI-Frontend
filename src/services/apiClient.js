/**
 * Real API Client
 * Connects the React frontend to the Express backend with Supabase Auth JWT,
 * per-user tenant isolation, and transparent token refresh.
 */

export const BASE_URL = import.meta.env.PROD
  ? 'https://aegis-ai-d4h1.onrender.com/api/v1'
  : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1');

const DEFAULT_ORG_ID = import.meta.env.VITE_DEFAULT_ORG_ID;

export const getStoredSession = () => {
  try {
    const raw = localStorage.getItem('aegis_auth_session');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setStoredSession = (session) => {
  try {
    if (!session) {
      localStorage.removeItem('aegis_auth_session');
    } else {
      localStorage.setItem('aegis_auth_session', JSON.stringify(session));
    }
  } catch {}
};

export const clearWorkspaceCaches = () => {
  const keysToClear = [
    'aegis_auth_session',
    'aegis_erp_integrations',
    'aegis_user_profile',
    'aegis_workflows',
    'aegis_projects',
    'aegis_notes',
    'aegis_calendar_events'
  ];
  try {
    for (const key of keysToClear) {
      localStorage.removeItem(key);
    }
  } catch {}
};

export const isAdminSession = (session = getStoredSession()) => {
  if (!session) return false;
  if (session.is_admin === true || session.user?.is_admin === true) return true;
  const role = String(session.role || session.user?.role || '').toUpperCase();
  return role === 'OWNER' || role === 'ADMIN';
};

export const saveAuthResponseToSession = (payload) => {
  const user = payload?.user || {};
  const sessionObj = {
    access_token: payload.access_token || null,
    refresh_token: payload.refresh_token || null,
    expires_at: payload.expires_at || null,
    id: user.id || null,
    auth_id: user.auth_id || null,
    email: user.email || '',
    full_name: user.full_name || user.email?.split('@')[0] || 'User',
    role: (user.role || 'USER').toUpperCase(),
    is_admin: Boolean(user.is_admin || ['OWNER', 'ADMIN'].includes((user.role || '').toUpperCase())),
    org_id: user.org_id || null,
    org_name: user.org_name || 'Workspace',
    org_plan: user.org_plan || 'Starter',
    is_demo: false
  };
  setStoredSession(sessionObj);
  return sessionObj;
};

let refreshPromise = null;

const tryRefreshAccessToken = async () => {
  if (refreshPromise) return refreshPromise;

  const session = getStoredSession();
  if (!session?.refresh_token) return null;

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data?.access_token) return null;
      const updated = {
        ...session,
        access_token: data.access_token,
        refresh_token: data.refresh_token || session.refresh_token,
        expires_at: data.expires_at || session.expires_at
      };
      setStoredSession(updated);
      return updated.access_token;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

const getAuthHeaders = (isJson = true, overrideToken = null) => {
  const headers = {};
  if (isJson) headers['Content-Type'] = 'application/json';
  const session = getStoredSession();
  const token = overrideToken || session?.access_token;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const resolveActiveOrgId = () => {
  const session = getStoredSession();
  if (session?.org_id) return session.org_id;
  if (session?.user?.org_id) return session.user.org_id;
  if (session?.is_demo) return DEFAULT_ORG_ID;
  return DEFAULT_ORG_ID;
};

const buildUrl = (endpoint) => {
  const url = new URL(`${BASE_URL}${endpoint}`);
  const orgId = resolveActiveOrgId();
  if (orgId && !endpoint.startsWith('/auth') && !url.searchParams.has('org_id') && !endpoint.includes('org_id')) {
    url.searchParams.append('org_id', orgId);
  }
  return url.toString();
};

const authorizedFetch = async (url, initBuilder, isJson = true) => {
  let response = await fetch(url, initBuilder(getAuthHeaders(isJson)));
  if (response.status === 401 && !url.includes('/auth/')) {
    const newToken = await tryRefreshAccessToken();
    if (newToken) {
      response = await fetch(url, initBuilder(getAuthHeaders(isJson, newToken)));
    }
  }
  return response;
};

export const apiClient = {
  get: async (endpoint) => {
    try {
      const url = buildUrl(endpoint);
      const response = await authorizedFetch(url, (headers) => ({ method: 'GET', headers }), true);
      if (!response.ok) {
        let errJson = null;
        try { errJson = await response.json(); } catch (_) {}
        const msg = errJson?.error?.message || errJson?.error || `HTTP error! status: ${response.status}`;
        throw new Error(msg);
      }
      return await response.json();
    } catch (error) {
      console.error(`[API GET ERROR] ${endpoint}:`, error);
      return { data: [], error: error.message };
    }
  },

  post: async (endpoint, payload = {}) => {
    try {
      const url = buildUrl(endpoint);
      const orgId = payload.org_id || resolveActiveOrgId();
      const bodyPayload = endpoint.startsWith('/auth') ? payload : { ...payload, org_id: orgId };
      const response = await authorizedFetch(
        url,
        (headers) => ({ method: 'POST', headers, body: JSON.stringify(bodyPayload) }),
        true
      );
      if (!response.ok) {
        let errJson = null;
        try { errJson = await response.json(); } catch (_) {}
        const msg = errJson?.error?.message || errJson?.error || errJson?.message || `HTTP error! status: ${response.status}`;
        throw new Error(msg);
      }
      return await response.json();
    } catch (error) {
      console.error(`[API POST ERROR] ${endpoint}:`, error);
      return { error: error.message };
    }
  },

  upload: async (endpoint, formData) => {
    try {
      const url = buildUrl(endpoint);
      const response = await authorizedFetch(
        url,
        (headers) => ({ method: 'POST', headers, body: formData }),
        false
      );
      if (!response.ok) {
        let errJson = null;
        try { errJson = await response.json(); } catch (_) {}
        const msg = errJson?.error?.message || errJson?.error || `HTTP error! status: ${response.status}`;
        throw new Error(msg);
      }
      return await response.json();
    } catch (error) {
      console.error(`[API UPLOAD ERROR] ${endpoint}:`, error);
      return { error: error.message };
    }
  },

  put: async (endpoint, payload = {}) => {
    try {
      const url = buildUrl(endpoint);
      const orgId = payload.org_id || resolveActiveOrgId();
      const response = await authorizedFetch(
        url,
        (headers) => ({ method: 'PUT', headers, body: JSON.stringify({ ...payload, org_id: orgId }) }),
        true
      );
      if (!response.ok) {
        let errJson = null;
        try { errJson = await response.json(); } catch (_) {}
        const msg = errJson?.error?.message || errJson?.error || `HTTP error! status: ${response.status}`;
        throw new Error(msg);
      }
      return await response.json();
    } catch (error) {
      console.error(`[API PUT ERROR] ${endpoint}:`, error);
      return { error: error.message };
    }
  },

  patch: async (endpoint, payload = {}) => {
    try {
      const url = buildUrl(endpoint);
      const response = await authorizedFetch(
        url,
        (headers) => ({ method: 'PATCH', headers, body: JSON.stringify(payload) }),
        true
      );
      if (!response.ok) {
        let errJson = null;
        try { errJson = await response.json(); } catch (_) {}
        const msg = errJson?.error?.message || errJson?.error || `HTTP error! status: ${response.status}`;
        throw new Error(msg);
      }
      return await response.json();
    } catch (error) {
      console.error(`[API PATCH ERROR] ${endpoint}:`, error);
      return { error: error.message };
    }
  },

  delete: async (endpoint) => {
    try {
      const url = buildUrl(endpoint);
      const response = await authorizedFetch(url, (headers) => ({ method: 'DELETE', headers }), true);
      if (!response.ok) {
        let errJson = null;
        try { errJson = await response.json(); } catch (_) {}
        const msg = errJson?.error?.message || errJson?.error || `HTTP error! status: ${response.status}`;
        throw new Error(msg);
      }
      return { success: true };
    } catch (error) {
      console.error(`[API DELETE ERROR] ${endpoint}:`, error);
      return { error: error.message };
    }
  }
};
