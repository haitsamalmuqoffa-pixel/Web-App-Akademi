import { pgTable, text, integer, timestamp, primaryKey, index } from 'drizzle-orm/pg-core';
import { users } from './auth.schema.js';
import { lessons } from './learning.schema.js';

export const userPlaybackState = pgTable(
  'user_playback_state',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonId: text('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    positionSec: integer('position_sec').notNull().default(0),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.lessonId] })]
);

export const userBookmarks = pgTable(
  'user_bookmarks',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonId: text('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    pdfPage: integer('pdf_page').notNull().default(1),
    label: text('label').notNull(),
    timestampSec: integer('timestamp_sec').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('bookmarks_user_created_idx').on(table.userId, table.createdAt)]
);

export const userLessonNotes = pgTable(
  'user_lesson_notes',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonId: text('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    segmentId: text('segment_id').notNull().default(''),
    timestampSec: integer('timestamp_sec').notNull().default(0),
    body: text('body').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('notes_user_lesson_idx').on(table.userId, table.lessonId)]
);

export const userSavedIbarat = pgTable(
  'user_saved_ibarat',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    bookId: integer('book_id').notNull().default(0),
    bookTitle: text('book_title').notNull(),
    author: text('author').notNull().default(''),
    volume: text('volume').notNull().default('1'),
    page: integer('page').notNull().default(1),
    arabic: text('arabic').notNull(),
    translationId: text('translation_id').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('saved_ibarat_user_idx').on(table.userId, table.createdAt)]
);

export const userDownloadedMaps = pgTable(
  'user_downloaded_maps',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonId: text('lesson_id').references(() => lessons.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    style: text('style').notNull().default('tasyjir_classic'),
    palette: text('palette').notNull().default('obsidian_gold'),
    format: text('format').notNull().default('SVG'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('downloaded_maps_user_idx').on(table.userId, table.createdAt)]
);
