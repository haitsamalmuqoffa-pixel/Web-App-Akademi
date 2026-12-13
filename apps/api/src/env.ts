import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(__dirname, '..', '..', '..', '.env');
const apiEnvPath = path.resolve(__dirname, '..', '..', '.env');

// Load workspace root .env first, then allow apps/api/.env overrides
if (fs.existsSync(rootEnvPath)) dotenv.config({ path: rootEnvPath });
if (fs.existsSync(apiEnvPath)) dotenv.config({ path: apiEnvPath, override: true });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default('127.0.0.1'),

  // PostgreSQL connection string (Drizzle ORM + pg Pool)
  DATABASE_URL: z
    .string()
    .min(1)
    .default('postgresql://postgres:postgres@localhost:5432/akademitm'),

  // Better Auth configuration
  BETTER_AUTH_SECRET: z
    .string()
    .min(16)
    .default('dev-akademi-taufiqul-mubtadiin-secret-change-in-production'),
  BETTER_AUTH_URL: z.string().url().default('http://localhost:3000'),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000'),

  // Optional Google OAuth (Better Auth social provider)
  GOOGLE_CLIENT_ID: z.string().optional().default(''),
  GOOGLE_CLIENT_SECRET: z.string().optional().default(''),

  // Payment Gateway — Lynk.id API & Webhook Verification
  LYNK_ID_API_KEY: z.string().optional().default(''),
  LYNK_ID_MERCHANT_KEY: z.string().optional().default(''),
  LYNK_ID_BASE_URL: z.string().optional().default('https://api.lynk.id'),
  PAYMENT_WEBHOOK_SECRET: z.string().optional().default(''),

  // Admin WhatsApp & Manual Transfer Info
  ADMIN_WHATSAPP: z.string().optional().default('6282342903422'),

  // Optional Notification / OTP Delivery Webhooks
  OTP_WEBHOOK_URL: z.string().optional().default(''),
  WHATSAPP_WEBHOOK_URL: z.string().optional().default(''),
  WHATSAPP_API_TOKEN: z.string().optional().default(''),

  // Turath.io Public API timeout (ms)
  TURATH_TIMEOUT_MS: z.coerce.number().int().positive().default(2000),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('[ENV ERROR] Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOriginsList: parsed.data.CORS_ORIGINS.split(',')
    .map((s) => s.trim())
    .filter(Boolean),
};
