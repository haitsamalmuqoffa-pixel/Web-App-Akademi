import {
  pgTable,
  pgEnum,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
} from 'drizzle-orm/pg-core';

export const curriculumTrackEnum = pgEnum('curriculum_track', [
  'live',
  'tasis',
  'tatwir',
  'tematik',
]);

export const programStatusKeyEnum = pgEnum('program_status_key', [
  'open',
  'lifetime',
  'khatam',
  'closed',
]);

export const ocrStatusEnum = pgEnum('ocr_status', [
  'pending',
  'processing',
  'completed',
  'failed',
]);

export interface CachedKitabTranslation {
  translation_id: string;
  mufradat: Array<{ ar: string; id: string }>;
  ai_confidence: number;
}

export const kitabPdfs = pgTable(
  'kitab_pdfs',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    arabicTitle: text('arabic_title').notNull().default(''),
    author: text('author').notNull(),
    track: text('track').notNull(),
    totalPages: integer('total_pages').notNull().default(28),
    accessLabel: text('access_label').notNull().default('Gratis Publik'),
    isPublic: boolean('is_public').notNull().default(false),
    programId: text('program_id').notNull().default(''),
    fileUrl: text('file_url').notNull().default(''),
    ocrStatus: ocrStatusEnum('ocr_status').notNull().default('completed'),
    excerptAr: text('excerpt_ar').notNull().default(''),
    excerptId: text('excerpt_id').notNull().default(''),
    translationsJson: jsonb('translations_json')
      .$type<Record<string, CachedKitabTranslation>>()
      .notNull()
      .default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('kitab_pdfs_track_idx').on(table.track)]
);

export const programs = pgTable(
  'programs',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    arabicTitle: text('arabic_title').notNull().default(''),
    coverImage: text('cover_image').notNull().default(''),
    flyerNo: text('flyer_no').notNull().default('01'),
    flyerLayout: text('flyer_layout').notNull().default('editorial-split'),
    editionTag: text('edition_tag').notNull().default(''),
    motif: text('motif').notNull().default('octagram'),
    schedule: text('schedule').notNull().default(''),
    author: text('author').notNull(),
    curriculumTrack: curriculumTrackEnum('curriculum_track').notNull(),
    trackLabel: text('track_label').notNull(),
    type: text('type').notNull(),
    formatDetail: text('format_detail').notNull().default(''),
    status: text('status').notNull(),
    statusKey: programStatusKeyEnum('status_key').notNull().default('lifetime'),
    price: integer('price').notNull().default(0),
    originalPrice: integer('original_price'),
    sessionsCount: integer('sessions_count').notNull().default(6),
    quotaFilled: integer('quota_filled').notNull().default(0),
    quotaTotal: integer('quota_total').notNull().default(200),
    featured: boolean('featured').notNull().default(false),
    zoomLink: text('zoom_link').notNull().default('https://zoom.us/j/98421034561'),
    waGroupLink: text('wa_group_link').notNull().default('https://chat.whatsapp.com/'),
    lessonId: text('lesson_id').notNull().default('lsn_risalah_jamiah_01'),
    kitabPdfId: text('kitab_pdf_id').references(() => kitabPdfs.id, { onDelete: 'set null' }),
    synopsis: text('synopsis').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('programs_track_status_idx').on(table.curriculumTrack, table.statusKey),
    index('programs_featured_idx').on(table.featured),
  ]
);
