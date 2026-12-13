import type { Request, Response, NextFunction } from 'express';
import type { ZodTypeAny } from 'zod';
import { BadRequestError } from '../lib/errors.js';

interface ValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.params) {
        const parsed = schemas.params.safeParse(req.params);
        if (!parsed.success) {
          return next(
            new BadRequestError('Parameter URL tidak valid.', parsed.error.flatten().fieldErrors)
          );
        }
        req.params = parsed.data;
      }

      if (schemas.query) {
        const parsed = schemas.query.safeParse(req.query);
        if (!parsed.success) {
          return next(
            new BadRequestError('Parameter query tidak valid.', parsed.error.flatten().fieldErrors)
          );
        }
        Object.assign(req.query, parsed.data);
      }

      if (schemas.body) {
        const parsed = schemas.body.safeParse(req.body ?? {});
        if (!parsed.success) {
          const fieldErrors = parsed.error.flatten().fieldErrors;
          const firstMessage =
            Object.values(fieldErrors).flat()[0] || 'Data permintaan tidak valid.';
          return next(new BadRequestError(firstMessage, fieldErrors));
        }
        req.body = parsed.data;
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}
