import { http } from '../lib/http-client.js';

/**
 * Client service for `apps/api/src/routes/admin.routes.ts`
 */
export const adminService = {
  // Analytics & KPIs
  /** GET /api/admin/analytics */
  getAnalytics: ({ signal } = {}) => http.get('/api/admin/analytics', { signal }),

  // Review Studio & Smart Ingestion Pipeline
  /** GET /api/admin/review-studio */
  getReviewStudio: ({ signal } = {}) => http.get('/api/admin/review-studio', { signal }),

  /** PATCH /api/admin/segments/:id/verify */
  verifySegment: (id, translationId) =>
    http.patch(
      `/api/admin/segments/${encodeURIComponent(id)}/verify`,
      translationId ? { translation_id: translationId } : {}
    ),

  /** POST /api/admin/pipeline/ingest */
  ingestLesson: (payload) => http.post('/api/admin/pipeline/ingest', payload),

  // Programs CMS CRUD
  /** POST /api/admin/programs */
  createProgram: (payload) => http.post('/api/admin/programs', payload),

  /** PUT /api/admin/programs/:id */
  updateProgram: (id, payload) =>
    http.put(`/api/admin/programs/${encodeURIComponent(id)}`, payload),

  /** DELETE /api/admin/programs/:id */
  deleteProgram: (id) => http.delete(`/api/admin/programs/${encodeURIComponent(id)}`),

  // Kitab PDF Library CMS CRUD
  /** POST /api/admin/kitabs */
  createKitab: (payload) => http.post('/api/admin/kitabs', payload),

  /** PUT /api/admin/kitabs/:id */
  updateKitab: (id, payload) =>
    http.put(`/api/admin/kitabs/${encodeURIComponent(id)}`, payload),

  /** DELETE /api/admin/kitabs/:id */
  deleteKitab: (id) => http.delete(`/api/admin/kitabs/${encodeURIComponent(id)}`),

  // Promo Codes CMS CRUD
  /** GET /api/admin/promos */
  getPromos: ({ signal } = {}) => http.get('/api/admin/promos', { signal }),

  /** POST /api/admin/promos */
  createPromo: (payload) => http.post('/api/admin/promos', payload),

  /** DELETE /api/admin/promos/:code */
  deletePromo: (code) => http.delete(`/api/admin/promos/${encodeURIComponent(code)}`),

  // Orders, Enrollments & CSV Export
  /** GET /api/admin/enrollments */
  getEnrollments: (limit = 50, { signal } = {}) =>
    http.get('/api/admin/enrollments', { params: { limit }, signal }),

  /** PATCH /api/admin/orders/:id/status */
  updateOrderStatus: (id, status) =>
    http.patch(`/api/admin/orders/${encodeURIComponent(id)}/status`, { status }),

  /** CSV export download URL for GET /api/admin/export/participants.csv */
  getParticipantsCsvUrl: () => '/api/admin/export/participants.csv',

  // Academy Settings
  /** PATCH /api/admin/settings */
  updateSettings: (payload) => http.patch('/api/admin/settings', payload),
};
