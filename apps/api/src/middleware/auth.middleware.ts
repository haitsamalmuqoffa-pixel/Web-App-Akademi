import type { Request, Response, NextFunction } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '../auth/auth.js';
import { ForbiddenError, UnauthorizedError } from '../lib/errors.js';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  role: 'santri' | 'admin';
  utmSource: string;
  image?: string | null;
}

export interface RequestAuthContext {
  authenticated: boolean;
  user: AuthUser | null;
  sessionId: string | null;
}

declare global {
  namespace Express {
    interface Request {
      auth: RequestAuthContext;
      rawBody?: Buffer;
    }
  }
}

/**
 * Resolves Better Auth session from request cookies/headers and attaches `req.auth`.
 * Non-blocking for public endpoints; guarded routes layer `requireAuth` / `requireAdmin` after it.
 */
export async function attachSession(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (result?.user && result?.session) {
      const u = result.user as Record<string, unknown>;
      req.auth = {
        authenticated: true,
        sessionId: result.session.id,
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          whatsapp: String(u.whatsapp ?? ''),
          role: u.role === 'admin' ? 'admin' : 'santri',
          utmSource: String(u.utmSource ?? 'whatsapp'),
          image: result.user.image ?? null,
        },
      };
    } else {
      req.auth = { authenticated: false, user: null, sessionId: null };
    }
    next();
  } catch (err) {
    next(err);
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth?.authenticated || !req.auth.user) {
    return next(new UnauthorizedError('Autentikasi diperlukan. Silakan masuk terlebih dahulu.'));
  }
  next();
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth?.authenticated || !req.auth.user) {
    return next(
      new UnauthorizedError('Autentikasi Admin diperlukan. Silakan masuk sebagai admin.')
    );
  }
  if (req.auth.user.role !== 'admin') {
    return next(new ForbiddenError('Akses ditolak. Endpoint ini khusus Administrator Akademi.'));
  }
  next();
}
