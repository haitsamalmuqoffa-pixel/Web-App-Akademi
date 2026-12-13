import { z } from 'zod';

export const verifySegmentSchema = z.object({
  translation_id: z.string().trim().optional(),
});

export const ingestPipelineSchema = z.object({
  title: z.string().trim().min(2, 'Judul sesi wajib diisi.'),
  programId: z.string().trim().default('prg_risalah_jamiah'),
  teacher: z.string().trim().default('Ustadz Pengajar Akademi Taufiqul Mubtadiin'),
  youtubeUrl: z.string().trim().default(''),
  kitabTitle: z.string().trim().default('Matan Kitab Turots'),
  kitabAuthor: z.string().trim().default('Ulama Klasik'),
  durationSec: z.coerce.number().int().min(60).default(1800),
  segments: z
    .array(
      z.object({
        chapter: z.string().trim().optional(),
        arabic_text: z.string().trim().optional(),
        translation_id: z.string().trim().optional(),
        ai_confidence: z.number().min(0).max(1).optional(),
      })
    )
    .optional(),
});

export const updateSettingsSchema = z.object({
  externalCheckoutLinks: z.record(z.unknown()).optional(),
  communityLinks: z.record(z.unknown()).optional(),
  announcement: z.record(z.unknown()).optional(),
});
