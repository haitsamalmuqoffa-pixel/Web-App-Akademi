import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/query-keys.js';
import { authService } from '../services/auth.service.js';

export function useLoginMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password, rememberMe = true }) =>
      authService.signInWithEmail({ email, password, rememberMe }),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.users.all });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      qc.invalidateQueries({ queryKey: queryKeys.catalog.kitabs() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useRegisterMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, email, password, whatsapp = '', utmSource = 'whatsapp' }) =>
      authService.signUpWithEmail({ name, email, password, whatsapp, utmSource }),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.users.all });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useGoogleLoginMutation(options = {}) {
  return useMutation({
    mutationFn: ({ callbackURL = '/dashboard' } = {}) =>
      authService.signInWithGoogle({ callbackURL }),
    ...options,
  });
}

export function useLogoutMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => authService.signOutSession(),
    onSuccess: (...args) => {
      qc.removeQueries({ queryKey: queryKeys.users.all });
      qc.removeQueries({ queryKey: queryKeys.dashboard.all });
      qc.removeQueries({ queryKey: queryKeys.admin.all });
      qc.invalidateQueries({ queryKey: queryKeys.catalog.kitabs() });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useChangePasswordMutation(options = {}) {
  return useMutation({
    mutationFn: ({ currentPassword, newPassword, revokeOtherSessions = false }) =>
      authService.changeUserPassword({ currentPassword, newPassword, revokeOtherSessions }),
    ...options,
  });
}

export function useSendResetOtpMutation(options = {}) {
  return useMutation({
    mutationFn: ({ email }) => authService.sendForgetPasswordOtp({ email }),
    ...options,
  });
}

export function useResetPasswordMutation(options = {}) {
  return useMutation({
    mutationFn: ({ email, otp, password }) =>
      authService.resetPasswordWithOtp({ email, otp, password }),
    ...options,
  });
}
