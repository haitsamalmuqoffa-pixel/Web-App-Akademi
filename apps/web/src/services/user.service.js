import { http } from '../lib/http-client.js';

/**
 * Client service for `apps/api/src/routes/user.routes.ts`
 */
export const userService = {
  /** GET /api/users/me */
  getMe: ({ signal } = {}) => http.get('/api/users/me', { signal }),

  /** PATCH /api/users/profile */
  updateProfile: (payload) => http.patch('/api/users/profile', payload),

  /** PATCH /api/users/preferences */
  updatePreferences: (payload) => http.patch('/api/users/preferences', payload),
};
