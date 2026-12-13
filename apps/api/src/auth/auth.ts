import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { emailOTP } from 'better-auth/plugins';
import { db } from '../db/index.js';
import * as schema from '../db/schema/index.js';
import { env } from '../env.js';

async function deliverOtpNotification(payload: {
  email: string;
  otp: string;
  type: string;
}): Promise<void> {
  if (env.OTP_WEBHOOK_URL) {
    try {
      await fetch(env.OTP_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(env.WHATSAPP_API_TOKEN ? { Authorization: `Bearer ${env.WHATSAPP_API_TOKEN}` } : {}),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(5000),
      });
      return;
    } catch (err) {
      console.error('[BetterAuth OTP Webhook Error]', err);
    }
  }

  if (env.NODE_ENV !== 'production') {
    console.log(
      `[BetterAuth OTP] type=${payload.type} email=${payload.email} otp=${payload.otp}`
    );
  }
}

export const auth = betterAuth({
  appName: 'Akademi Taufiqul Mubtadiin',
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins:
    env.NODE_ENV === 'production'
      ? env.corsOriginsList
      : [...env.corsOriginsList, 'http://localhost:*', 'http://127.0.0.1:*'],
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verifications,
    },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
  },
  socialProviders:
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
          },
        }
      : undefined,
  user: {
    additionalFields: {
      whatsapp: {
        type: 'string',
        required: false,
        defaultValue: '',
        input: true,
      },
      role: {
        type: 'string',
        required: false,
        defaultValue: 'santri',
        input: false, // Security: clients can never self-escalate to admin
      },
      utmSource: {
        type: 'string',
        required: false,
        defaultValue: 'whatsapp',
        input: true,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 14, // 14 days
    updateAge: 60 * 60 * 24, // refresh daily
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 60 * 10, // 10 minutes
      async sendVerificationOTP({ email, otp, type }) {
        await deliverOtpNotification({ email, otp, type });
      },
    }),
  ],
});

export type BetterAuthSession = typeof auth.$Infer.Session;
