import { QueryClient } from '@tanstack/react-query';
import { ApiClientError } from './http-client.js';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      gcTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error instanceof ApiClientError) {
          // Never retry 4xx client/auth errors or explicit offline failures
          if (error.status >= 400 && error.status < 500) return false;
          if (error.offline) return false;
        }
        return failureCount < 1;
      },
    },
    mutations: {
      retry: false,
    },
  },
});
