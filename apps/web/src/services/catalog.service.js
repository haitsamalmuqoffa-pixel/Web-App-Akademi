import { http } from '../lib/http-client.js';

/**
 * Client service for `apps/api/src/routes/catalog.routes.ts`
 */
export const catalogService = {
  /** GET /api/programs */
  getPrograms: (filters = {}, { signal } = {}) =>
    http.get('/api/programs', { params: filters, signal }),

  /** GET /api/programs/:key */
  getProgramByKey: (key, { signal } = {}) =>
    http.get(`/api/programs/${encodeURIComponent(key)}`, { signal }),

  /** GET /api/kitabs */
  getKitabs: ({ signal } = {}) => http.get('/api/kitabs', { signal }),

  /** Download URL helper for GET /api/kitabs/:id/download */
  getKitabDownloadUrl: (kitabId) => `/api/kitabs/${encodeURIComponent(kitabId)}/download`,
};
