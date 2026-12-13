import { z } from 'zod';

export const searchIbaratQuerySchema = z.object({
  q: z.string().optional().default(''),
  category: z.string().optional().default('all'),
});

export const saveIbaratSchema = z.object({
  book_id: z.coerce.number().int().default(0),
  book_title: z.string().trim().min(1).default('Kitab Turats'),
  author: z.string().trim().default(''),
  volume: z.union([z.string(), z.number()]).transform(String).default('1'),
  page: z.coerce.number().int().min(1).default(1),
  arabic: z.string().trim().min(1, 'Teks Arab wajib diisi.'),
  translation_id: z.string().trim().default(''),
});
