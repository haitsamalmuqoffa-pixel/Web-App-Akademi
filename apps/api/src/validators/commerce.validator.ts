import { z } from 'zod';

export const validatePromoSchema = z.object({
  code: z.string().trim().min(1, 'Kode promo wajib diisi.'),
});

export const checkoutSchema = z
  .object({
    program_id: z.string().trim().optional(),
    programId: z.string().trim().optional(),
    name: z.string().trim().optional(),
    whatsapp: z.string().trim().optional(),
    email: z.string().trim().email().optional().or(z.literal('')),
    payment_method: z.string().trim().optional(),
    paymentMethod: z.string().trim().optional(),
    promo_code: z.string().trim().optional(),
    promoCode: z.string().trim().optional(),
    addon_print: z.boolean().optional(),
    addonPrint: z.boolean().optional(),
    utm_source: z.string().trim().optional(),
    utmSource: z.string().trim().optional(),
    mode: z.enum(['paid', 'pending']).optional(),
  })
  .refine((d) => Boolean(d.program_id || d.programId), {
    message: 'Program kelas wajib dipilih.',
    path: ['program_id'],
  });

export const paymentWebhookSchema = z.object({
  invoice_no: z.string().trim().optional(),
  order_id: z.string().trim().optional(),
  status: z.string().trim().default('paid'),
  external_payment_id: z.string().trim().optional(),
});

export const createPromoSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2)
    .max(32)
    .transform((v) => v.toUpperCase()),
  discountPct: z.coerce.number().int().min(1).max(100),
  description: z.string().trim().default(''),
  active: z.boolean().default(true),
  maxUses: z.coerce.number().int().min(1).nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['paid', 'pending', 'expired', 'refunded']),
});
