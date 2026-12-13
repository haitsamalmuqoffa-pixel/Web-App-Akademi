import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../lib/query-keys.js';
import { catalogService } from '../services/catalog.service.js';

export function useProgramsQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.catalog.programs(filters),
    queryFn: ({ signal }) => catalogService.getPrograms(filters, { signal }),
    staleTime: 2 * 60_000,
    ...options,
  });
}

export function useProgramQuery(key, options = {}) {
  return useQuery({
    queryKey: queryKeys.catalog.program(key),
    queryFn: ({ signal }) => catalogService.getProgramByKey(key, { signal }),
    enabled: Boolean(key),
    staleTime: 2 * 60_000,
    ...options,
  });
}

export function useKitabsQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.catalog.kitabs(),
    queryFn: ({ signal }) => catalogService.getKitabs({ signal }),
    staleTime: 2 * 60_000,
    ...options,
  });
}
