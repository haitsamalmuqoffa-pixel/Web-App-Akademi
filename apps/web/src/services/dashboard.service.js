import { http } from '../lib/http-client.js';

/**
 * Client service for `apps/api/src/routes/dashboard.routes.ts`
 */
export const dashboardService = {
  /** GET /api/dashboard/santri */
  getSantriDashboard: ({ signal } = {}) => http.get('/api/dashboard/santri', { signal }),

  /** Certificate HTML URL helper for GET /api/certificates/:key */
  getCertificateUrl: (certKey) => `/api/certificates/${encodeURIComponent(certKey)}`,
};
