import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../lib/errors.js';
import { env } from '../env.js';

interface PgErrorLike {
  code?: string;
  detail?: string;
  constraint?: string;
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validasi data gagal.',
      code: 'VALIDATION_ERROR',
      details: err.flatten().fieldErrors,
    });
    return;
  }

  const pgErr = err as PgErrorLike | undefined;
  if (pgErr?.code === '23505') {
    res.status(409).json({
      error: 'Data duplikat sudah terdaftar.',
      code: 'UNIQUE_VIOLATION',
    });
    return;
  }
  if (pgErr?.code === '23503') {
    res.status(400).json({
      error: 'Referensi relasi data tidak ditemukan.',
      code: 'FOREIGN_KEY_VIOLATION',
    });
    return;
  }

  console.error('[API ERROR]', req.method, req.originalUrl, err);
  const message =
    env.NODE_ENV === 'production'
      ? 'Terjadi kesalahan internal pada server.'
      : err instanceof Error
        ? err.message
        : 'Terjadi kesalahan pada server.';

  res.status(500).json({ error: message, code: 'INTERNAL_SERVER_ERROR' });
}
