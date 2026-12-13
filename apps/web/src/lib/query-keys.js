/**
 * Centralized hierarchical TanStack Query key factory.
 * Keeps cache invalidation deterministic across all domain hooks.
 */
export const queryKeys = {
  health: {
    all: ['health'],
    status: () => ['health', 'status'],
    config: () => ['health', 'config'],
  },
  users: {
    all: ['users'],
    me: () => ['users', 'me'],
  },
  catalog: {
    all: ['catalog'],
    programs: (filters = {}) => ['catalog', 'programs', filters],
    program: (key) => ['catalog', 'program', key],
    kitabs: () => ['catalog', 'kitabs'],
  },
  learning: {
    all: ['learning'],
    lessons: (programId = '') => ['learning', 'lessons', programId],
    lesson: (lessonId) => ['learning', 'lesson', lessonId],
    notes: (lessonId = '') => ['learning', 'notes', lessonId],
  },
  ibarat: {
    all: ['ibarat'],
    search: (q = '', category = 'all') => ['ibarat', 'search', q, category],
  },
  dashboard: {
    all: ['dashboard'],
    santri: () => ['dashboard', 'santri'],
  },
  admin: {
    all: ['admin'],
    analytics: () => ['admin', 'analytics'],
    reviewStudio: () => ['admin', 'review-studio'],
    enrollments: (limit = 50) => ['admin', 'enrollments', limit],
    promos: () => ['admin', 'promos'],
  },
};
