import { pgTable, pgEnum, text, boolean, timestamp, jsonb, index } from 'drizzle-orm/pg-core';

export const userRoleEnum = pgEnum('user_role', ['santri', 'admin']);

export interface StudyPrefs {
  showHarakat: boolean;
  waReminders: boolean;
  kitabPaper: boolean;
  arabicSize: 'small' | 'medium' | 'large';
}

export const DEFAULT_STUDY_PREFS: StudyPrefs = {
  showHarakat: true,
  waReminders: true,
  kitabPaper: true,
  arabicSize: 'medium',
};

/**
 * Better Auth `user` table + Academy custom fields (`whatsapp`, `role`, `utmSource`, `studyPrefs`).
 */
export const users = pgTable(
  'users',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    emailVerified: boolean('email_verified').notNull().default(false),
    image: text('image'),
    whatsapp: text('whatsapp').notNull().default(''),
    role: userRoleEnum('role').notNull().default('santri'),
    utmSource: text('utm_source').notNull().default('whatsapp'),
    studyPrefs: jsonb('study_prefs').$type<StudyPrefs>().notNull().default(DEFAULT_STUDY_PREFS),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('users_role_idx').on(table.role)]
);

/**
 * Better Auth `session` table.
 */
export const sessions = pgTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    token: text('token').notNull().unique(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('sessions_user_id_idx').on(table.userId)]
);

/**
 * Better Auth `account` table (stores email/password hashes and OAuth tokens e.g. Google).
 */
export const accounts = pgTable(
  'accounts',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('accounts_user_id_idx').on(table.userId)]
);

/**
 * Better Auth `verification` table (email verification tokens & 6-digit OTP reset codes).
 */
export const verifications = pgTable(
  'verifications',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('verifications_identifier_idx').on(table.identifier)]
);
