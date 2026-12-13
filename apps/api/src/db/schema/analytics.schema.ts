import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
} from 'drizzle-orm/pg-core';
import { users } from './auth.schema.js';
import { lessons } from './learning.schema.js';

export interface TurathHit {
  id: string;
  book_id: number;
  book_title: string;
  author: string;
  field: string;
  category: string;
  madhhab: string;
  volume: string;
  page: number;
  arabic: string;
  translation_id: string;
  source: string;
  turath_url: string;
}

export const userLearningEvents = pgTable(
  'user_learning_events',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonId: text('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    eventType: text('event_type').notNull(),
    videoTimestamp: integer('video_timestamp').notNull().default(0),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('events_lesson_type_ts_idx').on(table.lessonId, table.eventType, table.videoTimestamp),
  ]
);

export const ibaratSearchLogs = pgTable(
  'ibarat_search_logs',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
    queryText: text('query_text').notNull(),
    normalizedQuery: text('normalized_query').notNull().default(''),
    category: text('category').notNull().default('all'),
    turathBookId: integer('turath_book_id'),
    resultCount: integer('result_count').notNull().default(0),
    source: text('source').notNull().default('local'),
    savedToNotes: boolean('saved_to_notes').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('ibarat_logs_created_idx').on(table.createdAt)]
);

export const ibaratCache = pgTable(
  'ibarat_cache',
  {
    cacheKey: text('cache_key').primaryKey(),
    payload: jsonb('payload').$type<TurathHit[]>().notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  },
  (table) => [index('ibarat_cache_expires_idx').on(table.expiresAt)]
);

export const academySettings = pgTable('academy_settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
