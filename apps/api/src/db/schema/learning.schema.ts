import {
  pgTable,
  pgEnum,
  text,
  integer,
  boolean,
  numeric,
  timestamp,
  jsonb,
  index,
} from 'drizzle-orm/pg-core';
import { programs, kitabPdfs } from './catalog.schema.js';
import { users } from './auth.schema.js';

export const syncStatusEnum = pgEnum('sync_status', [
  'draft',
  'processing',
  'needs_review',
  'published',
]);

export const ingestionStatusEnum = pgEnum('ingestion_status', [
  'queued',
  'processing',
  'needs_review',
  'published',
  'failed',
]);

export interface HighlightBBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MufradatEntry {
  ar: string;
  id: string;
}

export interface MindMapNode {
  id: string;
  label_id: string;
  label_ar?: string;
  timestamp_sec: number;
  pdf_page: number;
  children?: MindMapNode[];
}

export interface IngestionStep {
  step: number;
  name: string;
  status: 'pending' | 'active' | 'done' | 'failed';
  detail: string;
}

export const lessons = pgTable(
  'lessons',
  {
    id: text('id').primaryKey(),
    programId: text('program_id').references(() => programs.id, { onDelete: 'set null' }),
    programSlug: text('program_slug').notNull(),
    sequenceNo: integer('sequence_no').notNull().default(1),
    title: text('title').notNull(),
    teacher: text('teacher').notNull(),
    youtubeId: text('youtube_id').notNull().default(''),
    youtubeUrl: text('youtube_url').notNull().default(''),
    sourceTitle: text('source_title').notNull().default(''),
    sourceChannel: text('source_channel').notNull().default(''),
    videoHlsUrl: text('video_hls_url').notNull().default(''),
    durationSec: integer('duration_sec').notNull().default(1800),
    kitabPdfId: text('kitab_pdf_id').references(() => kitabPdfs.id, { onDelete: 'set null' }),
    kitabTitle: text('kitab_title').notNull(),
    kitabAuthor: text('kitab_author').notNull(),
    totalPages: integer('total_pages').notNull().default(6),
    syncStatus: syncStatusEnum('sync_status').notNull().default('published'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('lessons_program_seq_idx').on(table.programId, table.sequenceNo),
    index('lessons_sync_status_idx').on(table.syncStatus),
  ]
);

export const lessonPdfSyncs = pgTable(
  'lesson_pdf_syncs',
  {
    id: text('id').primaryKey(),
    lessonId: text('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    segmentId: text('segment_id').notNull(),
    sequenceNo: integer('sequence_no').notNull().default(1),
    chapterTitle: text('chapter_title').notNull(),
    startSec: integer('start_sec').notNull(),
    endSec: integer('end_sec').notNull(),
    pdfPage: integer('pdf_page').notNull(),
    highlightCoords: jsonb('highlight_coords')
      .$type<HighlightBBox>()
      .notNull()
      .default({ x: 0.12, y: 0.18, w: 0.76, h: 0.16 }),
    arabicText: text('arabic_text').notNull(),
    translationId: text('translation_id').notNull(),
    mufradat: jsonb('mufradat').$type<MufradatEntry[]>().notNull().default([]),
    aiConfidenceScore: numeric('ai_confidence_score', { precision: 4, scale: 2 })
      .notNull()
      .default('0.90'),
    verifiedByAdmin: boolean('verified_by_admin').notNull().default(false),
    turathQuery: text('turath_query').notNull().default(''),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('syncs_lesson_start_idx').on(table.lessonId, table.startSec),
    index('syncs_review_idx').on(table.verifiedByAdmin, table.aiConfidenceScore),
  ]
);

export const lessonMindmaps = pgTable('lesson_mindmaps', {
  id: text('id').primaryKey(),
  lessonId: text('lesson_id')
    .notNull()
    .unique()
    .references(() => lessons.id, { onDelete: 'cascade' }),
  structureJson: jsonb('structure_json').$type<MindMapNode>().notNull(),
  defaultStyle: text('default_style').notNull().default('tasyjir_classic'),
  defaultPalette: text('default_palette').notNull().default('obsidian_gold'),
  isReviewedByAdmin: boolean('is_reviewed_by_admin').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const ingestionJobs = pgTable(
  'ingestion_jobs',
  {
    id: text('id').primaryKey(),
    lessonId: text('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    programId: text('program_id').references(() => programs.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    youtubeUrl: text('youtube_url').notNull().default(''),
    kitabTitle: text('kitab_title').notNull(),
    status: ingestionStatusEnum('status').notNull().default('needs_review'),
    stepsJson: jsonb('steps_json').$type<IngestionStep[]>().notNull().default([]),
    createdBy: text('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (table) => [index('ingestion_jobs_created_idx').on(table.createdAt)]
);
