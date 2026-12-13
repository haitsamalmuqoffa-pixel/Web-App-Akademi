import { http } from '../lib/http-client.js';

/**
 * Client service for `apps/api/src/routes/learning.routes.ts`
 */
export const learningService = {
  /** GET /api/lessons */
  getLessons: (programId, { signal } = {}) =>
    http.get('/api/lessons', {
      params: programId ? { program_id: programId } : undefined,
      signal,
    }),

  /** GET /api/lessons/:lessonId */
  getLesson: (lessonId, { signal } = {}) =>
    http.get(`/api/lessons/${encodeURIComponent(lessonId)}`, { signal }),

  /** PUT /api/lessons/:lessonId/progress */
  saveProgress: (lessonId, positionSec) =>
    http.put(`/api/lessons/${encodeURIComponent(lessonId)}/progress`, {
      position_sec: positionSec,
    }),

  /** POST /api/lessons/:lessonId/complete */
  completeLesson: (lessonId) =>
    http.post(`/api/lessons/${encodeURIComponent(lessonId)}/complete`),

  /** GET /api/notes */
  getNotes: (lessonId, { signal } = {}) =>
    http.get('/api/notes', {
      params: lessonId ? { lesson_id: lessonId } : undefined,
      signal,
    }),

  /** POST /api/notes */
  createNote: (payload) => http.post('/api/notes', payload),

  /** PATCH /api/notes/:id */
  updateNote: (id, body) => http.patch(`/api/notes/${encodeURIComponent(id)}`, { body }),

  /** DELETE /api/notes/:id */
  deleteNote: (id) => http.delete(`/api/notes/${encodeURIComponent(id)}`),

  /** POST /api/bookmarks */
  createBookmark: (payload) => http.post('/api/bookmarks', payload),

  /** DELETE /api/bookmarks/:id */
  deleteBookmark: (id) => http.delete(`/api/bookmarks/${encodeURIComponent(id)}`),

  /** POST /api/mindmaps/exports */
  logMindMapExport: (payload) => http.post('/api/mindmaps/exports', payload),

  /** POST /api/events */
  trackEvent: (payload) => http.post('/api/events', payload),

  /** POST /api/translate */
  translateArabic: (payload) => http.post('/api/translate', payload),
};
