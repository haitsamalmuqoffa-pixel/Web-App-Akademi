import { http } from '../lib/http-client.js';

/**
 * Client service for `apps/api/src/routes/health.routes.ts`
 */
export const healthService = {
  /** GET /api/health */
  getHealth: ({ signal } = {}) => http.get('/api/health', { signal }),

  /** GET /api/config */
  getPublicConfig: ({ signal } = {}) => http.get('/api/config', { signal }),
};
