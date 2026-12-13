import React, { createContext, useCallback, useContext } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from '../lib/auth-client.js';
import { queryKeys } from '../lib/query-keys.js';
import { authService } from '../services/auth.service.js';

const AuthContext = createContext({
  user: null,
  session: null,
  loading: true,
  refreshUser: async () => null,
  setUser: () => {},
  logout: async () => {},
});

export function AuthProvider({ children }) {
  const qc = useQueryClient();
  const { data: sessionData, isPending, refetch } = useSession();

  const user = sessionData?.user ?? null;
  const session = sessionData?.session ?? null;

  const refreshUser = useCallback(async () => {
    const res = await refetch();
    qc.invalidateQueries({ queryKey: queryKeys.users.me() });
    qc.invalidateQueries({ queryKey: queryKeys.dashboard.santri() });
    return res?.data?.user ?? null;
  }, [refetch, qc]);

  const setUser = useCallback(() => {
    // Better Auth's useSession() store is reactive; trigger refetch to sync latest additionalFields
    void refetch();
  }, [refetch]);

  const logout = useCallback(async () => {
    try {
      await authService.signOutSession();
    } finally {
      qc.removeQueries({ queryKey: queryKeys.users.all });
      qc.removeQueries({ queryKey: queryKeys.dashboard.all });
      qc.removeQueries({ queryKey: queryKeys.admin.all });
      qc.invalidateQueries({ queryKey: queryKeys.catalog.kitabs() });
      await refetch();
    }
  }, [qc, refetch]);

  return (
    <AuthContext.Provider value={{ user, session, loading: isPending, refreshUser, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
