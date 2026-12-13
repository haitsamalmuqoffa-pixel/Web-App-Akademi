import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/query-keys.js';
import { ibaratService } from '../services/ibarat.service.js';

export function useIbaratSearchQuery({ q = '', category = 'all' } = {}, options = {}) {
  const trimmed = String(q || '').trim();
  return useQuery({
    queryKey: queryKeys.ibarat.search(trimmed, category),
    queryFn: ({ signal }) => ibaratService.searchIbarat({ q: trimmed, category }, { signal }),
    enabled: Boolean(trimmed) && (options.enabled ?? true),
    staleTime: 5 * 60_000,
    ...options,
  });
}

export function useSaveIbaratMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => ibaratService.saveIbarat(payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.santri() });
      qc.invalidateQueries({ queryKey: queryKeys.users.me() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useDeleteIbaratMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => ibaratService.deleteSavedIbarat(id),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.santri() });
      qc.invalidateQueries({ queryKey: queryKeys.users.me() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}
