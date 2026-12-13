import { z } from 'zod';

export const listProgramsQuerySchema = z.object({
  track: z.string().optional().default('all'),
  status: z.string().optional().default('all'),
  q: z.string().optional().default(''),
  sort: z.enum(['default', 'price-asc', 'price-desc', 'title']).optional().default('default'),
});

export const createProgramSchema = z.object({
  title: z.string().trim().min(2, 'Judul kitab wajib diisi.'),
  author: z.string().trim().min(2, 'Nama muallif wajib diisi.'),
  arabicTitle: z.string().trim().optional(),
  track: z.enum(['live', 'tasis', 'tatwir', 'tematik']).default('tasis'),
  price: z.coerce.number().int().min(0).default(55000),
  originalPrice: z.coerce.number().int().min(0).nullable().optional(),
  sessions: z.coerce.number().int().min(1).default(6),
  quotaTotal: z.coerce.number().int().min(1).default(200),
  schedule: z.string().trim().optional(),
  formatDetail: z.string().trim().optional(),
  zoomUrl: z.string().trim().optional(),
  waGroupUrl: z.string().trim().optional(),
  synopsis: z.string().trim().optional(),
  kitabPdfId: z.string().trim().nullable().optional(),
});

export const updateProgramSchema = createProgramSchema.partial();

export const createKitabSchema = z.object({
  title: z.string().trim().min(2, 'Judul kitab wajib diisi.'),
  arabicTitle: z.string().trim().default(''),
  author: z.string().trim().min(2, 'Nama pengarang wajib diisi.'),
  track: z.string().trim().default("Ta'sis"),
  totalPages: z.coerce.number().int().min(1).default(28),
  accessLabel: z.string().trim().default('Khusus Peserta'),
  isPublic: z.boolean().default(false),
  programId: z.string().trim().default(''),
  fileUrl: z.string().trim().default(''),
  excerptAr: z.string().trim().default(''),
  excerptId: z.string().trim().default(''),
});

export const updateKitabSchema = createKitabSchema.partial();
