/* ==========================================================================
   Akademi Taufiqul Mubtadiin — Shared Frontend API Client
   Connects the React SPA & static pages to the Express + Drizzle + PostgreSQL
   + Better Auth backend (/api/* and /api/auth/*).
   ========================================================================== */

export function escapeHtml(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function apiFetch(endpoint, opts = {}) {
  try {
    const headers = { ...(opts.headers || {}) };
    let body = opts.body;
    if (body && typeof body === 'object' && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }
    const res = await fetch(endpoint, {
      method: opts.method || 'GET',
      credentials: 'include',
      headers,
      body,
      signal: opts.signal || AbortSignal.timeout(opts.timeoutMs || 8000),
    });
    const ct = res.headers.get('content-type') || '';
    const data = ct.includes('application/json') ? await res.json() : await res.text();
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data,
        error: data?.message || data?.error || `HTTP ${res.status}`,
        offline: false,
      };
    }
    return { ok: true, status: res.status, data, error: null, offline: false };
  } catch (err) {
    return { ok: false, status: 0, data: null, error: err?.message || 'Offline', offline: true };
  }
}

export const api = {
  // Public config & catalog
  getConfig: () => apiFetch('/api/config'),
  getPrograms: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/api/programs${qs ? '?' + qs : ''}`);
  },
  getProgram: (key) => apiFetch(`/api/programs/${encodeURIComponent(key)}`),
  getKitabs: () => apiFetch('/api/kitabs'),

  // Better Auth & User State
  me: () => apiFetch('/api/users/me'),
  login: (email, password) =>
    apiFetch('/api/auth/sign-in/email', {
      method: 'POST',
      body: { email, password },
    }),
  register: (payload) =>
    apiFetch('/api/auth/sign-up/email', {
      method: 'POST',
      body: {
        name: payload.name,
        email: payload.email,
        password: payload.password,
        whatsapp: payload.whatsapp || '',
        utmSource: payload.utm_source || payload.utmSource || 'whatsapp',
      },
    }),
  googleLogin: (payload = {}) =>
    apiFetch('/api/auth/sign-in/social', {
      method: 'POST',
      body: {
        provider: 'google',
        callbackURL: payload.callbackURL || '/dashboard',
      },
    }),
  logout: () => apiFetch('/api/auth/sign-out', { method: 'POST', body: {} }),
  changePassword: (currentPassword, newPassword) =>
    apiFetch('/api/auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword, revokeOtherSessions: false },
    }),
  sendResetOtp: (email) =>
    apiFetch('/api/auth/email-otp/send-verification-otp', {
      method: 'POST',
      body: { email, type: 'forget-password' },
    }),
  resetPasswordWithOtp: (email, otp, password) =>
    apiFetch('/api/auth/email-otp/reset-password', {
      method: 'POST',
      body: { email, otp, password },
    }),
  updateProfile: (payload) => apiFetch('/api/users/profile', { method: 'PATCH', body: payload }),
  updatePreferences: (payload) =>
    apiFetch('/api/users/preferences', { method: 'PATCH', body: payload }),

  // Promo & Checkout
  validatePromo: (code) => apiFetch('/api/promos/validate', { method: 'POST', body: { code } }),
  checkout: (payload) => apiFetch('/api/checkout', { method: 'POST', body: payload }),

  // Study Workspace
  getLessons: (programId) =>
    apiFetch(`/api/lessons${programId ? '?program_id=' + encodeURIComponent(programId) : ''}`),
  getLesson: (lessonId) => apiFetch(`/api/lessons/${encodeURIComponent(lessonId)}`),
  saveProgress: (lessonId, positionSec) =>
    apiFetch(`/api/lessons/${encodeURIComponent(lessonId)}/progress`, {
      method: 'PUT',
      body: { position_sec: positionSec },
    }),
  completeLesson: (lessonId) =>
    apiFetch(`/api/lessons/${encodeURIComponent(lessonId)}/complete`, { method: 'POST' }),
  getNotes: (lessonId) =>
    apiFetch(`/api/notes${lessonId ? '?lesson_id=' + encodeURIComponent(lessonId) : ''}`),
  createNote: (payload) => apiFetch('/api/notes', { method: 'POST', body: payload }),
  updateNote: (id, body) =>
    apiFetch(`/api/notes/${encodeURIComponent(id)}`, { method: 'PATCH', body: { body } }),
  deleteNote: (id) => apiFetch(`/api/notes/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  trackEvent: (payload) => apiFetch('/api/events', { method: 'POST', body: payload }),
  addBookmark: (payload) => apiFetch('/api/bookmarks', { method: 'POST', body: payload }),
  deleteBookmark: (id) =>
    apiFetch(`/api/bookmarks/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  logMindMapExport: (payload) =>
    apiFetch('/api/mindmaps/exports', { method: 'POST', body: payload }),
  translateArabic: (payload) => apiFetch('/api/translate', { method: 'POST', body: payload }),

  // Pencari Ibarat (Turath.io Proxy)
  searchIbarat: (q, category = 'all') =>
    apiFetch(
      `/api/ibarat/search?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`
    ),
  saveIbarat: (payload) => apiFetch('/api/ibarat/saved', { method: 'POST', body: payload }),
  deleteIbarat: (id) =>
    apiFetch(`/api/ibarat/saved/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Dashboards & Admin CMS
  getSantriDashboard: () => apiFetch('/api/dashboard/santri'),
  getAdminAnalytics: () => apiFetch('/api/admin/analytics'),
  getReviewStudio: () => apiFetch('/api/admin/review-studio'),
  verifySegment: (id, translationId) =>
    apiFetch(`/api/admin/segments/${encodeURIComponent(id)}/verify`, {
      method: 'PATCH',
      body: translationId ? { translation_id: translationId } : {},
    }),
  ingestLesson: (payload) => apiFetch('/api/admin/pipeline/ingest', { method: 'POST', body: payload }),
  createProgram: (payload) => apiFetch('/api/admin/programs', { method: 'POST', body: payload }),
  updateProgram: (id, payload) =>
    apiFetch(`/api/admin/programs/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteProgram: (id) =>
    apiFetch(`/api/admin/programs/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  createKitab: (payload) => apiFetch('/api/admin/kitabs', { method: 'POST', body: payload }),
  updateKitab: (id, payload) =>
    apiFetch(`/api/admin/kitabs/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteKitab: (id) =>
    apiFetch(`/api/admin/kitabs/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getAdminEnrollments: () => apiFetch('/api/admin/enrollments'),
  updateOrderStatus: (id, status) =>
    apiFetch(`/api/admin/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
    }),
  updateSettings: (payload) => apiFetch('/api/admin/settings', { method: 'PATCH', body: payload }),
};
