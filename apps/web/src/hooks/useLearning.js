import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/query-keys.js';
import { learningService } from '../services/learning.service.js';

export function useLessonsQuery(programId = '', options = {}) {
  return useQuery({
    queryKey: queryKeys.learning.lessons(programId),
    queryFn: ({ signal }) => learningService.getLessons(programId || undefined, { signal }),
    staleTime: 2 * 60_000,
    ...options,
  });
}

export function useLessonQuery(lessonId, options = {}) {
  return useQuery({
    queryKey: queryKeys.learning.lesson(lessonId),
    queryFn: ({ signal }) => learningService.getLesson(lessonId, { signal }),
    enabled: Boolean(lessonId),
    staleTime: 60_000,
    ...options,
  });
}

export function useNotesQuery(lessonId = '', options = {}) {
  return useQuery({
    queryKey: queryKeys.learning.notes(lessonId),
    queryFn: ({ signal }) => learningService.getNotes(lessonId || undefined, { signal }),
    ...options,
  });
}

export function useSaveProgressMutation(options = {}) {
  return useMutation({
    mutationFn: ({ lessonId, positionSec }) => learningService.saveProgress(lessonId, positionSec),
    ...options,
  });
}

export function useCompleteLessonMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (lessonId) => learningService.completeLesson(lessonId),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.santri() });
      qc.invalidateQueries({ queryKey: queryKeys.users.me() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useCreateNoteMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => learningService.createNote(payload),
    onSuccess: (data, vars, ctx) => {
      qc.invalidateQueries({ queryKey: queryKeys.learning.notes(vars?.lesson_id || '') });
      qc.invalidateQueries({ queryKey: queryKeys.learning.notes('') });
      options.onSuccess?.(data, vars, ctx);
    },
    ...options,
  });
}

export function useUpdateNoteMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }) => learningService.updateNote(id, body),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: ['learning', 'notes'] });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useDeleteNoteMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => learningService.deleteNote(id),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: ['learning', 'notes'] });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useCreateBookmarkMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => learningService.createBookmark(payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.santri() });
      qc.invalidateQueries({ queryKey: queryKeys.users.me() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useDeleteBookmarkMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => learningService.deleteBookmark(id),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.santri() });
      qc.invalidateQueries({ queryKey: queryKeys.users.me() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useLogMindMapExportMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => learningService.logMindMapExport(payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.santri() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useTrackEventMutation(options = {}) {
  return useMutation({
    mutationFn: (payload) => learningService.trackEvent(payload),
    ...options,
  });
}

export function useTranslateArabicMutation(options = {}) {
  return useMutation({
    mutationFn: (payload) => learningService.translateArabic(payload),
    ...options,
  });
}
