import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/query-keys.js';
import { adminService } from '../services/admin.service.js';

export function useAdminAnalyticsQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.admin.analytics(),
    queryFn: ({ signal }) => adminService.getAnalytics({ signal }),
    staleTime: 30_000,
    ...options,
  });
}

export function useReviewStudioQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.admin.reviewStudio(),
    queryFn: ({ signal }) => adminService.getReviewStudio({ signal }),
    staleTime: 30_000,
    ...options,
  });
}

export function useAdminEnrollmentsQuery(limit = 50, options = {}) {
  return useQuery({
    queryKey: queryKeys.admin.enrollments(limit),
    queryFn: ({ signal }) => adminService.getEnrollments(limit, { signal }),
    staleTime: 30_000,
    ...options,
  });
}

export function useAdminPromosQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.admin.promos(),
    queryFn: ({ signal }) => adminService.getPromos({ signal }),
    staleTime: 60_000,
    ...options,
  });
}

export function useVerifySegmentMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, translationId }) => adminService.verifySegment(id, translationId),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.reviewStudio() });
      qc.invalidateQueries({ queryKey: queryKeys.learning.all });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useIngestLessonMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => adminService.ingestLesson(payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.reviewStudio() });
      qc.invalidateQueries({ queryKey: queryKeys.learning.all });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useCreateProgramMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => adminService.createProgram(payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.catalog.all });
      qc.invalidateQueries({ queryKey: queryKeys.admin.analytics() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useUpdateProgramMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => adminService.updateProgram(id, payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.catalog.all });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useDeleteProgramMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminService.deleteProgram(id),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.catalog.all });
      qc.invalidateQueries({ queryKey: queryKeys.admin.analytics() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useCreateKitabMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => adminService.createKitab(payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.catalog.kitabs() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useUpdateKitabMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => adminService.updateKitab(id, payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.catalog.kitabs() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useDeleteKitabMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminService.deleteKitab(id),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.catalog.kitabs() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useCreatePromoMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => adminService.createPromo(payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.promos() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useDeletePromoMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code) => adminService.deletePromo(code),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.promos() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useUpdateOrderStatusMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => adminService.updateOrderStatus(id, status),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.all });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      qc.invalidateQueries({ queryKey: queryKeys.catalog.all });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useUpdateSettingsMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => adminService.updateSettings(payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.health.config() });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.santri() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}
