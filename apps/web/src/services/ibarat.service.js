import { http } from '../lib/http-client.js';

/**
 * Client service for `apps/api/src/routes/ibarat.routes.ts`
 */
export const ibaratService = {
  /** GET /api/ibarat/search */
  searchIbarat: ({ q = '', category = 'all' } = {}, { signal } = {}) =>
    http.get('/api/ibarat/search', {
      params: { q, category },
      signal,
    }),

  /** POST /api/ibarat/saved */
  saveIbarat: (payload) => http.post('/api/ibarat/saved', payload),

  /** DELETE /api/ibarat/saved/:id */
  deleteSavedIbarat: (id) => http.delete(`/api/ibarat/saved/${encodeURIComponent(id)}`),
};
