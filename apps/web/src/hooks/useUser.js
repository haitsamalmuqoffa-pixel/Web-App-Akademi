import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/query-keys.js';
import { userService } from '../services/user.service.js';

export function useMeQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.users.me(),
    queryFn: ({ signal }) => userService.getMe({ signal }),
    staleTime: 60_000,
    ...options,
  });
}

export function useUpdateProfileMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => userService.updateProfile(payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.users.me() });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.santri() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useUpdatePreferencesMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => userService.updatePreferences(payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.users.me() });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.santri() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}
