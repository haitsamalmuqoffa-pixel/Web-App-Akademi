import { authClient } from '../lib/auth-client.js';
import { ApiClientError } from '../lib/http-client.js';

/**
 * Unwraps Better Auth client `{ data, error }` response and throws a normalized ApiClientError on failure.
 * @template T
 * @param {Promise<{ data: T, error: { status?: number, code?: string, message?: string } | null }>} promise
 * @returns {Promise<T>}
 */
async function unwrapAuth(promise) {
  let result;
  try {
    result = await promise;
  } catch (err) {
    throw new ApiClientError(0, err?.message || 'Tidak dapat terhubung ke layanan autentikasi.', {
      code: 'OFFLINE',
      offline: true,
    });
  }

  if (result?.error) {
    throw new ApiClientError(
      result.error.status || 400,
      result.error.message || 'Autentikasi gagal.',
      { code: result.error.code || 'AUTH_ERROR', data: result.error }
    );
  }
  return result?.data ?? null;
}

/**
 * Client service for Better Auth (`/api/auth/*`) using the official `better-auth/react` client.
 */
export const authService = {
  /** GET /api/auth/get-session */
  getSession: () => unwrapAuth(authClient.getSession()),

  /** POST /api/auth/sign-in/email */
  signInWithEmail: ({ email, password, rememberMe = true }) =>
    unwrapAuth(
      authClient.signIn.email({
        email: String(email || '').trim().toLowerCase(),
        password,
        rememberMe,
      })
    ),

  /** POST /api/auth/sign-up/email */
  signUpWithEmail: ({ name, email, password, whatsapp = '', utmSource = 'whatsapp' }) =>
    unwrapAuth(
      authClient.signUp.email({
        name: String(name || '').trim(),
        email: String(email || '').trim().toLowerCase(),
        password,
        whatsapp: String(whatsapp || '').trim(),
        utmSource: String(utmSource || 'whatsapp').trim(),
      })
    ),

  /** POST /api/auth/sign-in/social (Google OAuth) */
  signInWithGoogle: ({ callbackURL = '/dashboard' } = {}) =>
    unwrapAuth(
      authClient.signIn.social({
        provider: 'google',
        callbackURL,
      })
    ),

  /** POST /api/auth/sign-out */
  signOutSession: () => unwrapAuth(authClient.signOut()),

  /** POST /api/auth/change-password */
  changeUserPassword: ({ currentPassword, newPassword, revokeOtherSessions = false }) =>
    unwrapAuth(
      authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions,
      })
    ),

  /** POST /api/auth/email-otp/send-verification-otp */
  sendForgetPasswordOtp: ({ email }) =>
    unwrapAuth(
      authClient.emailOtp.sendVerificationOtp({
        email: String(email || '').trim().toLowerCase(),
        type: 'forget-password',
      })
    ),

  /** POST /api/auth/email-otp/reset-password */
  resetPasswordWithOtp: ({ email, otp, password }) =>
    unwrapAuth(
      authClient.emailOtp.resetPassword({
        email: String(email || '').trim().toLowerCase(),
        otp: String(otp || '').trim(),
        password,
      })
    ),
};
