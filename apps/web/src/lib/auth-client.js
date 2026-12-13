import { createAuthClient } from 'better-auth/react';
import { emailOTPClient } from 'better-auth/client/plugins';

/**
 * Official Better Auth React Client configured for same-origin proxy (/api/auth/*)
 * with 6-digit Email OTP plugin for password recovery (LupaSandiPage).
 */
export const authClient = createAuthClient({
  baseURL: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000',
  plugins: [emailOTPClient()],
});

export const {
  useSession,
  signIn,
  signUp,
  signOut,
  changePassword,
  emailOtp,
} = authClient;
