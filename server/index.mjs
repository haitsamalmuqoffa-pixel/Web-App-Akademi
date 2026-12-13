/* ==========================================================================
   Akademi Taufiqul Mubtadiin — Unified Full-Stack Web App & API Server
   Serves all frontend HTML/CSS/JS/Media assets + /api/* SQLite REST API
   on a single origin (default http://localhost:3000).
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { seedDatabase } from './seed.mjs';
import { handleApi } from './routes.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'text/javascript; charset=utf-8',
  '.mjs':  'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
  '.woff2':'font/woff2',
  '.csv':  'text/csv; charset=utf-8',
  '.mp4':  'video/mp4',
  '.webm': 'video/webm'
};

// Block direct HTTP access to server code, database files, workspace sources, or env files
const BLOCKED_PREFIXES = ['/server/', '/.env', '/package.json', '/package-lock.json', '/apps/', '/packages/', '/node_modules/'];
const WEB_DIST = path.join(ROOT, 'apps', 'web', 'dist');
const WEB_DIST_INDEX = path.join(WEB_DIST, 'index.html');

export function createAppServer() {
  const seedInfo = seedDatabase(false);

  const server = http.createServer(async (req, res) => {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(urlObj.pathname);

    // Baseline security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    // 1. API Routes
    if (pathname.startsWith('/api/')) {
      return handleApi(req, res, urlObj);
    }

    // 2. Security guard: never expose backend source or SQLite DB over HTTP
    if (BLOCKED_PREFIXES.some(p => pathname.toLowerCase().startsWith(p))) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    // 3. Static Frontend File Resolution (React+Vite SPA dist first, fallback to shared media)
    const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const hasSpaDist = fs.existsSync(WEB_DIST_INDEX);
    let targetFile = null;

    if (hasSpaDist) {
      const distCandidate = path.resolve(WEB_DIST, relPath);
      if (distCandidate.startsWith(WEB_DIST) && fs.existsSync(distCandidate) && fs.statSync(distCandidate).isFile()) {
        targetFile = distCandidate;
      }
    }

    // Serve shared media assets (kitab covers, logos, favicons) from workspace root
    if (!targetFile && (relPath.startsWith('shared/') || relPath === 'favicon.svg' || relPath === 'share.jpg')) {
      const rootCandidate = path.resolve(ROOT, relPath);
      if (rootCandidate.startsWith(ROOT) && fs.existsSync(rootCandidate) && fs.statSync(rootCandidate).isFile()) {
        targetFile = rootCandidate;
      }
    }

    // SPA Fallback: serve React+Vite dist/index.html for all client routes (incl. legacy *.html links)
    if (!targetFile && hasSpaDist) {
      const extReq = path.extname(relPath).toLowerCase();
      if (!extReq || extReq === '.html') {
        targetFile = WEB_DIST_INDEX;
      }
    }

    if (!targetFile) {
      const fullPath = path.resolve(ROOT, relPath);
      if (!fullPath.startsWith(ROOT)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
        targetFile = fullPath;
      }
    }

    if (!targetFile || !fs.existsSync(targetFile) || !fs.statSync(targetFile).isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>404 — Akademi Taufiqul Mubtadiin</title></head><body style="background:#090908;color:#fafafa;font-family:sans-serif;display:grid;place-items:center;min-height:100vh;text-align:center"><div><h1 style="color:#f9dc95">404 — Halaman Tidak Ditemukan</h1><p><a href="/" style="color:#e9b85a">Kembali ke Beranda Akademi Taufiqul Mubtadiin</a></p></div></body></html>`);
      return;
    }

    const ext = path.extname(targetFile).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    const stat = fs.statSync(targetFile);
    const cacheHdr = ext === '.html' || ext === '.js' || ext === '.css'
      ? 'no-cache'
      : 'public, max-age=3600';

    // HTTP Byte-Range support for smooth MP4 video scrubbing in browser
    const range = req.headers.range;
    if (range && (ext === '.mp4' || ext === '.webm')) {
      const m = /^bytes=(\d+)-(\d*)$/.exec(range);
      if (m) {
        const start = Number(m[1]);
        const end = m[2] ? Math.min(stat.size - 1, Number(m[2])) : stat.size - 1;
        res.writeHead(206, {
          'Content-Type': mime,
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': String(end - start + 1),
          'Cache-Control': cacheHdr
        });
        fs.createReadStream(targetFile, { start, end }).pipe(res);
        return;
      }
    }

    res.writeHead(200, { 'Content-Type': mime, 'Content-Length': String(stat.size), 'Accept-Ranges': 'bytes', 'Cache-Control': cacheHdr });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(targetFile).pipe(res);
  });

  return { server, seedInfo };
}

const isMain = process.argv[1] && process.argv[1].endsWith('index.mjs');
if (isMain) {
  const { server, seedInfo } = createAppServer();
  server.listen(PORT, HOST, () => {
    console.log(`[Akademi Taufiqul Mubtadiin] Full-Stack Server aktif di http://localhost:${PORT}`);
    console.log(`[Database] SQLite WAL siap (${seedInfo.seeded ? 'baru di-seed' : 'termuat'}, ${seedInfo.programs} program)`);
  });
}
