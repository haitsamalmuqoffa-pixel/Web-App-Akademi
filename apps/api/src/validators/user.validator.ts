import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, 'Nama tidak boleh kosong.').max(120).optional(),
  whatsapp: z.string().trim().max(32).optional(),
});

export const updateStudyPrefsSchema = z.object({
  showHarakat: z.boolean().optional(),
  waReminders: z.boolean().optional(),
  kitabPaper: z.boolean().optional(),
  arabicSize: z.enum(['small', 'medium', 'large']).optional(),
});
