import {
  pgTable,
  pgEnum,
  text,
  integer,
  boolean,
  timestamp,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';
import { users } from './auth.schema.js';
import { programs } from './catalog.schema.js';

export const paymentStatusEnum = pgEnum('payment_status', [
  'pending',
  'paid',
  'expired',
  'refunded',
]);

export const promoCodes = pgTable('promo_codes', {
  code: text('code').primaryKey(), // Stored uppercase
  discountPct: integer('discount_pct').notNull(),
  description: text('description').notNull().default(''),
  active: boolean('active').notNull().default(true),
  maxUses: integer('max_uses'),
  usedCount: integer('used_count').notNull().default(0),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const orders = pgTable(
  'orders',
  {
    id: text('id').primaryKey(),
    invoiceNo: text('invoice_no').notNull().unique(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    programId: text('program_id')
      .notNull()
      .references(() => programs.id, { onDelete: 'restrict' }),
    programTitle: text('program_title').notNull(),
    baseAmount: integer('base_amount').notNull(),
    addonPrint: boolean('addon_print').notNull().default(false),
    addonAmount: integer('addon_amount').notNull().default(0),
    discountCode: text('discount_code').references(() => promoCodes.code, {
      onDelete: 'set null',
    }),
    discountAmount: integer('discount_amount').notNull().default(0),
    amount: integer('amount').notNull(),
    paymentMethod: text('payment_method').notNull().default('QRIS'),
    paymentStatus: paymentStatusEnum('payment_status').notNull().default('paid'),
    externalPaymentId: text('external_payment_id'),
    utmSource: text('utm_source').notNull().default('whatsapp'),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('orders_user_created_idx').on(table.userId, table.createdAt),
    index('orders_status_utm_idx').on(table.paymentStatus, table.utmSource),
  ]
);

export const enrollments = pgTable(
  'enrollments',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    programId: text('program_id')
      .notNull()
      .references(() => programs.id, { onDelete: 'cascade' }),
    orderId: text('order_id').references(() => orders.id, { onDelete: 'set null' }),
    paymentStatus: paymentStatusEnum('payment_status').notNull().default('paid'),
    progressPct: integer('progress_pct').notNull().default(0),
    certificateNo: text('certificate_no').unique(),
    paidAt: timestamp('paid_at', { withTimezone: true }).notNull().defaultNow(),
    accessExpiresAt: timestamp('access_expires_at', { withTimezone: true }),
  },
  (table) => [
    uniqueIndex('enrollments_user_program_uidx').on(table.userId, table.programId),
    index('enrollments_user_idx').on(table.userId),
  ]
);
