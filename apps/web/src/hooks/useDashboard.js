import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../lib/query-keys.js';
import { dashboardService } from '../services/dashboard.service.js';

export function useSantriDashboardQuery(options = {}) {
  return useQuery({
    queryKey: queryKeys.dashboard.santri(),
    queryFn: ({ signal }) => dashboardService.getSantriDashboard({ signal }),
    staleTime: 30_000,
    ...options,
  });
}
