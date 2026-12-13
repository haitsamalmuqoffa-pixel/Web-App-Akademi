import rateLimit from 'express-rate-limit';

export const authRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Terlalu banyak percobaan autentikasi. Silakan coba lagi beberapa menit.',
    code: 'RATE_LIMITED',
  },
});

export const checkoutRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Terlalu banyak permintaan checkout. Silakan tunggu sebentar.',
    code: 'RATE_LIMITED',
  },
});

export const ibaratRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Batas pencarian ibarat tercapai. Coba lagi dalam 1 menit.',
    code: 'RATE_LIMITED',
  },
});
