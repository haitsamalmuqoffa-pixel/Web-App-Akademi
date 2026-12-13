import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../lib/query-keys.js';
import { healthService } from '../services/health.service.js';

export function useHealthQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.health.status(),
    queryFn: ({ signal }) => healthService.getHealth({ signal }),
    staleTime: 30_000,
    ...options,
  });
}

export function usePublicConfigQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.health.config(),
    queryFn: ({ signal }) => healthService.getPublicConfig({ signal }),
    staleTime: 2 * 60_000,
    ...options,
  });
}
