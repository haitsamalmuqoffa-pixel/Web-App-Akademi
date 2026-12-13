import { http } from '../lib/http-client.js';

/**
 * Client service for `apps/api/src/routes/commerce.routes.ts`
 */
export const commerceService = {
  /** POST /api/promos/validate */
  validatePromo: (code) => http.post('/api/promos/validate', { code }),

  /** POST /api/checkout */
  createCheckout: (payload) => http.post('/api/checkout', payload),
};
