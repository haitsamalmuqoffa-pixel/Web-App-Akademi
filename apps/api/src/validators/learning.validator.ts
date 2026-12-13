import { z } from 'zod';

export const saveProgressSchema = z.object({
  position_sec: z.coerce.number().min(0).default(0),
});

export const createNoteSchema = z
  .object({
    lesson_id: z.string().trim().default('lsn_risalah_jamiah_01'),
    segment_id: z.string().trim().default(''),
    timestamp_sec: z.coerce.number().min(0).default(0),
    body: z.string().trim().optional(),
    content: z.string().trim().optional(),
  })
  .refine((d) => Boolean((d.body || d.content || '').trim()), {
    message: 'Isi catatan tidak boleh kosong.',
    path: ['body'],
  });

export const updateNoteSchema = z.object({
  body: z.string().trim().min(1, 'Isi catatan tidak boleh kosong.'),
});

export const createBookmarkSchema = z.object({
  lesson_id: z.string().trim().optional(),
  lessonId: z.string().trim().optional(),
  pdf_page: z.coerce.number().int().min(1).optional(),
  page: z.coerce.number().int().min(1).optional(),
  timestamp_sec: z.coerce.number().min(0).optional(),
  ts: z.coerce.number().min(0).optional(),
  label: z.string().trim().default('Halaman Kitab'),
});

export const logMindMapExportSchema = z.object({
  lesson_id: z.string().trim().optional(),
  lessonId: z.string().trim().optional(),
  title: z.string().trim().default('Tasyjir'),
  style: z.string().trim().default('tasyjir_classic'),
  palette: z.string().trim().default('obsidian_gold'),
  format: z.string().trim().default('SVG'),
});

export const trackEventSchema = z.object({
  lesson_id: z.string().trim().default('lsn_risalah_jamiah_01'),
  event_type: z
    .enum(['play', 'pause', 'rewind', 'translate', 'turath', 'mindmap_export', 'complete'])
    .default('play'),
  video_timestamp: z.coerce.number().min(0).default(0),
  metadata: z.record(z.unknown()).default({}),
});

export const translateArabicSchema = z.object({
  arabic_text: z.string().optional(),
  text: z.string().optional(),
  kitab_id: z.string().optional(),
  lesson_id: z.string().optional(),
  segment_id: z.string().optional(),
  video_timestamp: z.coerce.number().min(0).optional(),
});
