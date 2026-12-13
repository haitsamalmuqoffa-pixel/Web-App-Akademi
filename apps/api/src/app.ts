import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './auth/auth.js';
import { env } from './env.js';
import { attachSession } from './middleware/auth.middleware.js';
import { authRateLimiter } from './middleware/rate-limit.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';
import { apiRouter } from './routes/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = path.resolve(__dirname, '..', '..', '..');
const WEB_DIST = path.join(WORKSPACE_ROOT, 'apps', 'web', 'dist');
const WEB_DIST_INDEX = path.join(WEB_DIST, 'index.html');
const SHARED_DIR = path.join(WORKSPACE_ROOT, 'shared');

const BLOCKED_PREFIXES = [
  '/server/',
  '/.env',
  '/package.json',
  '/package-lock.json',
  '/apps/',
  '/packages/',
  '/node_modules/',
  '/docker-compose.yml',
];

export function createApp(): Express {
  const app = express();

  app.set('trust proxy', 1);

  // 1. Security Headers & CORS
  app.use(
    helmet({
      contentSecurityPolicy: false, // Allows YouTube embeds, Google Fonts, and inline SPA theme script
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.corsOriginsList.includes(origin)) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      credentials: true,
    })
  );

  // 2. Mount Better Auth handler BEFORE express.json() (required by Better Auth Express adapter)
  app.use('/api/auth', authRateLimiter);
  app.all('/api/auth/*splat', toNodeHandler(auth));

  // 3. JSON Body Parser (retains req.rawBody for HMAC payment webhook signature verification)
  app.use(
    express.json({
      limit: '1mb',
      verify: (req, _res, buf) => {
        (req as express.Request).rawBody = buf;
      },
    })
  );

  // 4. Attach Better Auth Session Context to all /api/* routes
  app.use('/api', attachSession, apiRouter);

  // 5. Security Guard: never serve backend source, DB files, or env files statically
  app.use((req, res, next) => {
    const lower = req.path.toLowerCase();
    if (BLOCKED_PREFIXES.some((p) => lower.startsWith(p))) {
      res.status(403).type('text/plain').send('Forbidden');
      return;
    }
    next();
  });

  // 6. Static Assets & React+Vite SPA Serving
  if (fs.existsSync(SHARED_DIR)) {
    app.use('/shared', express.static(SHARED_DIR, { maxAge: '1h' }));
  }

  if (fs.existsSync(WEB_DIST)) {
    app.use(express.static(WEB_DIST, { index: false }));
  }

  // SPA Fallback for client-side routes (including legacy *.html links)
  app.get('*splat', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    if (fs.existsSync(WEB_DIST_INDEX)) {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(WEB_DIST_INDEX);
      return;
    }
    res.status(404).type('text/html').send(
      '<!doctype html><html lang="id"><head><meta charset="utf-8"><title>404 — Akademi Taufiqul Mubtadiin</title></head><body><h1>Frontend belum di-build. Jalankan npm run build:web atau npm run dev:web.</h1></body></html>'
    );
  });

  // 7. Global Error Handler
  app.use(errorHandler);

  return app;
}
