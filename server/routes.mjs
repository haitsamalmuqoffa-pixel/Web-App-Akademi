/* ==========================================================================
   Akademi Taufiqul Mubtadiin — Complete REST API Router (/api/*)
   Covers Auth, Programs, Kitab PDFs, Checkout & Webhooks, Study Workspace,
   Turath.io Proxy, Santri Dashboard + E-Certificates, Admin CMS & SQL Analytics.
   ========================================================================== */

import crypto from 'node:crypto';
import { getDb, hashPassword, verifyPassword, uid } from './db.mjs';
import { searchIbarat } from './services/turath.mjs';
import { translateArabicText, runIngestionPipeline } from './services/pipeline.mjs';
import { ACADEMY_META, formatRupiah } from '../shared/data.js';

const SESSION_COOKIE = 'atm_sid';
const SESSION_DAYS = 14;

/* ---------- Security & Rate-Limit Helpers ---------- */
export function escapeHtml(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const authHits = new Map();
function checkAuthRateLimit(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim();
  const now = Date.now();
  const win = 10 * 60 * 1000;
  const list = (authHits.get(ip) || []).filter(t => now - t < win);
  if (list.length >= 60) return false;
  list.push(now);
  authHits.set(ip, list);
  return true;
}

function requireAdmin(session, res) {
  if (!session.authenticated || !session.user) {
    sendJson(res, 401, { error: 'Autentikasi Admin diperlukan. Silakan masuk sebagai admin.' });
    return false;
  }
  if (session.user.role !== 'admin') {
    sendJson(res, 403, { error: 'Akses ditolak. Endpoint ini khusus Administrator Akademi.' });
    return false;
  }
  return true;
}

/* ---------- HTTP Helpers ---------- */
export function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

export function sendHtml(res, status, html, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    ...extraHeaders
  });
  res.end(html);
}

export async function readBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload terlalu besar'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); }
      catch { resolve({ _raw: raw }); }
    });
    req.on('error', reject);
  });
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k) out[k] = decodeURIComponent(v.join('='));
  }
  return out;
}

function createSession(userId) {
  const db = getDb();
  const token = crypto.randomBytes(24).toString('hex');
  const exp = new Date(Date.now() + SESSION_DAYS * 86400 * 1000).toISOString();
  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, exp);
  const cookie = `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`;
  return { token, cookie };
}

function getSessionUser(req) {
  const db = getDb();
  const cookies = parseCookies(req);
  const authHdr = req.headers.authorization || '';
  const token = cookies[SESSION_COOKIE] || (authHdr.startsWith('Bearer ') ? authHdr.slice(7).trim() : '');
  if (token) {
    const row = db.prepare(`
      SELECT u.id, u.name, u.email, u.whatsapp, u.role, u.utm_source, u.created_at
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token = ? AND s.expires_at > ?
    `).get(token, new Date().toISOString());
    if (row) return { user: row, authenticated: true, token };
  }
  // Seamless demo santri fallback ONLY when DEMO_AUTO_LOGIN is not explicitly 'false' (never grants admin!)
  if (process.env.DEMO_AUTO_LOGIN === 'false') {
    return { user: null, authenticated: false, token: null };
  }
  const demo = db.prepare('SELECT id, name, email, whatsapp, role, utm_source, created_at FROM users WHERE id = ?').get('usr_santri_01');
  return { user: demo, authenticated: false, token: null };
}

function formatProgramRow(r) {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    arabicTitle: r.arabic_title,
    coverImage: r.cover_image || `shared/kitab-covers/${r.slug}.png`,
    flyerNo: r.flyer_no,
    flyerLayout: r.flyer_layout,
    editionTag: r.edition_tag,
    motif: r.motif,
    schedule: r.schedule,
    author: r.author,
    track: r.curriculum_track,
    trackLabel: r.track_label,
    format: r.type,
    formatDetail: r.format_detail,
    status: r.status,
    statusKey: r.status_key,
    price: r.price,
    originalPrice: r.original_price || undefined,
    sessions: r.sessions_count,
    quota: `${r.quota_filled} / ${r.quota_total} kursi`,
    quotaFilled: r.quota_filled,
    quotaTotal: r.quota_total,
    featured: Boolean(r.featured),
    zoomUrl: r.zoom_link,
    waGroupUrl: r.wa_group_link,
    lessonId: r.lesson_id,
    pdfId: r.kitab_pdf_id,
    synopsis: r.synopsis
  };
}

function formatKitabRow(k) {
  return {
    id: k.id,
    title: k.title,
    arabicTitle: k.arabic_title,
    author: k.author,
    track: k.track,
    pages: k.pages,
    access: k.access_label,
    isPublic: Boolean(k.is_public),
    programId: k.program_id,
    fileUrl: k.file_url || `/api/kitabs/${k.id}/download`,
    ocrStatus: k.ocr_status,
    excerptAr: k.excerpt_ar,
    excerptId: k.excerpt_id
  };
}

function getUserStateBundle(userId) {
  const db = getDb();
  const user = db.prepare('SELECT id, name, email, whatsapp, role, utm_source, created_at FROM users WHERE id = ?').get(userId);
  const enrolledRows = db.prepare('SELECT program_id, progress_pct, certificate_no, paid_at FROM enrollments WHERE user_id = ? AND payment_status = ?').all(userId, 'paid');
  const orders = db.prepare(`
    SELECT id, invoice_no, program_id, program_title, amount, discount_code, payment_method, payment_status, created_at, paid_at
    FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 30
  `).all(userId).map(o => ({
    id: o.invoice_no,
    orderId: o.id,
    programId: o.program_id,
    title: o.program_title,
    amount: o.amount,
    discountCode: o.discount_code,
    method: o.payment_method,
    status: o.payment_status === 'paid' ? 'Terverifikasi' : (o.payment_status === 'pending' ? 'Menunggu Bayar' : 'Kedaluwarsa'),
    paymentStatus: o.payment_status,
    date: (o.paid_at || o.created_at || '').slice(0, 10)
  }));

  const bookmarks = db.prepare('SELECT id, lesson_id, pdf_page, label, timestamp_sec FROM user_bookmarks WHERE user_id = ? ORDER BY created_at DESC LIMIT 30').all(userId).map(b => ({
    id: b.id, lessonId: b.lesson_id, page: b.pdf_page, label: b.label, ts: b.timestamp_sec
  }));

  const savedIbarat = db.prepare('SELECT id, book_id, book_title, author, volume, page, arabic, translation_id FROM user_saved_ibarat WHERE user_id = ? ORDER BY created_at DESC LIMIT 40').all(userId);
  const downloadedMaps = db.prepare('SELECT id, lesson_id, title, style, palette, format, created_at FROM user_downloaded_maps WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').all(userId).map(m => ({
    id: m.id, lessonId: m.lesson_id, title: m.title, style: m.style, palette: m.palette, format: m.format, date: (m.created_at || '').slice(0, 10)
  }));

  const pbRows = db.prepare('SELECT lesson_id, position_sec FROM user_playback_state WHERE user_id = ?').all(userId);
  const playbackPos = {};
  for (const r of pbRows) playbackPos[r.lesson_id] = r.position_sec;

  return {
    user: user ? { ...user, loggedIn: true } : null,
    enrolledIds: enrolledRows.map(e => e.program_id),
    enrollments: enrolledRows,
    orders,
    bookmarks,
    savedIbarat,
    downloadedMaps,
    playbackPos
  };
}

function getLessonPayload(lessonId, userId) {
  const db = getDb();
  const lsn = db.prepare('SELECT * FROM lessons WHERE id = ?').get(lessonId);
  if (!lsn) return null;
  const syncs = db.prepare('SELECT * FROM lesson_pdf_syncs WHERE lesson_id = ? ORDER BY sequence_no ASC, start_sec ASC').all(lessonId);
  const mm = db.prepare('SELECT * FROM lesson_mindmaps WHERE lesson_id = ?').get(lessonId);
  const pb = userId ? db.prepare('SELECT position_sec FROM user_playback_state WHERE user_id = ? AND lesson_id = ?').get(userId, lessonId) : null;

  return {
    lesson_id: lsn.id,
    program_id: lsn.program_id,
    program_slug: lsn.program_slug,
    title: lsn.title,
    teacher: lsn.teacher,
    sync_status: lsn.sync_status,
    resume_sec: pb?.position_sec || 0,
    video: {
      youtube_id: lsn.youtube_id || '',
      youtube_url: lsn.youtube_url || '',
      source_title: lsn.source_title || lsn.title,
      source_channel: lsn.source_channel || lsn.teacher,
      hls_url: lsn.video_hls_url || '',
      duration_sec: lsn.duration_sec
    },
    pdf: {
      kitab_id: lsn.kitab_pdf_id || '',
      kitab_title: lsn.kitab_title,
      author: lsn.kitab_author,
      total_pages: lsn.total_pages
    },
    sync_segments: syncs.map(s => ({
      db_id: s.id,
      segment_id: s.segment_id,
      chapter: s.chapter,
      start_sec: s.start_sec,
      end_sec: s.end_sec,
      pdf_page: s.pdf_page,
      highlight_bbox: JSON.parse(s.highlight_coords_json || '{}'),
      arabic_text: s.arabic_text,
      translation_id: s.translation_id,
      mufradat: JSON.parse(s.mufradat_json || '[]'),
      ai_confidence: s.ai_confidence_score,
      verified_by_admin: Boolean(s.verified_by_admin),
      turath_query: s.turath_query
    })),
    mindmap: {
      default_style: mm?.default_style || 'tasyjir_classic',
      default_palette: mm?.default_palette || 'obsidian_gold',
      is_reviewed_by_admin: Boolean(mm?.is_reviewed_by_admin),
      root: mm ? JSON.parse(mm.structure_json) : { id: 'root', label_id: lsn.title, label_ar: 'الدرس', timestamp_sec: 0, pdf_page: 1, children: [] }
    }
  };
}

function getSettings() {
  const db = getDb();
  const rows = db.prepare('SELECT key, value_json FROM academy_settings').all();
  const map = {};
  for (const r of rows) {
    try { map[r.key] = JSON.parse(r.value_json); } catch { map[r.key] = r.value_json; }
  }
  return map;
}

/* ---------- Main API Dispatcher ---------- */
export async function handleApi(req, res, urlObj) {
  const db = getDb();
  const method = req.method.toUpperCase();
  const pathname = urlObj.pathname;
  const session = getSessionUser(req);
  const userId = session.user?.id || 'usr_santri_01';

  try {
    // 1. HEALTH & PUBLIC CONFIG
    if (method === 'GET' && pathname === '/api/health') {
      const counts = {
        programs: db.prepare('SELECT COUNT(*) AS c FROM programs').get().c,
        lessons: db.prepare('SELECT COUNT(*) AS c FROM lessons').get().c,
        users: db.prepare('SELECT COUNT(*) AS c FROM users').get().c,
        orders: db.prepare('SELECT COUNT(*) AS c FROM orders').get().c
      };
      return sendJson(res, 200, { ok: true, service: 'Akademi Taufiqul Mubtadiin API', database: 'sqlite-wal', counts });
    }

    if (method === 'GET' && pathname === '/api/config') {
      const settings = getSettings();
      const risalah = db.prepare('SELECT quota_filled, quota_total, price, zoom_link FROM programs WHERE id = ?').get('prg_risalah_jamiah');
      return sendJson(res, 200, {
        academy: {
          ...ACADEMY_META,
          community: settings.community_links || ACADEMY_META.community,
          featuredEvent: {
            ...ACADEMY_META.featuredEvent,
            seatsFilled: risalah?.quota_filled ?? ACADEMY_META.featuredEvent.seatsFilled,
            seatsTotal: risalah?.quota_total ?? ACADEMY_META.featuredEvent.seatsTotal,
            price: risalah?.price ?? ACADEMY_META.featuredEvent.price,
            zoomUrl: risalah?.zoom_link || ACADEMY_META.featuredEvent.zoomUrl
          }
        },
        externalCheckoutLinks: settings.external_checkout_links || {},
        announcement: settings.announcement || null
      });
    }

    // 2. AUTHENTICATION & PROFILE (PRD 4.5)
    if (method === 'GET' && pathname === '/api/auth/me') {
      const bundle = getUserStateBundle(userId);
      return sendJson(res, 200, { authenticated: session.authenticated, ...bundle });
    }

    if (method === 'POST' && pathname === '/api/auth/register') {
      if (!checkAuthRateLimit(req)) return sendJson(res, 429, { error: 'Terlalu banyak percobaan. Coba lagi beberapa menit.' });
      const body = await readBody(req);
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const whatsapp = String(body.whatsapp || '').trim();
      const utm = String(body.utm_source || 'whatsapp').trim();

      if (!name || !email || password.length < 6) {
        return sendJson(res, 400, { error: 'Nama, email valid, dan kata sandi minimal 6 karakter wajib diisi.' });
      }
      const dup = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (dup) return sendJson(res, 409, { error: 'Email sudah terdaftar. Silakan masuk dengan akun Anda.' });

      const newId = uid('usr');
      db.prepare(`
        INSERT INTO users (id, name, email, password_hash, whatsapp, role, utm_source)
        VALUES (?, ?, ?, ?, ?, 'santri', ?)
      `).run(newId, name, email, hashPassword(password), whatsapp, utm);

      const { cookie } = createSession(newId);
      return sendJson(res, 201, { ok: true, authenticated: true, ...getUserStateBundle(newId) }, { 'Set-Cookie': cookie });
    }

    if (method === 'POST' && pathname === '/api/auth/login') {
      if (!checkAuthRateLimit(req)) return sendJson(res, 429, { error: 'Terlalu banyak percobaan login. Coba lagi beberapa menit.' });
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!user || !verifyPassword(password, user.password_hash)) {
        return sendJson(res, 401, { error: 'Email atau kata sandi tidak cocok.' });
      }
      const { cookie } = createSession(user.id);
      return sendJson(res, 200, { ok: true, authenticated: true, ...getUserStateBundle(user.id) }, { 'Set-Cookie': cookie });
    }

    if (method === 'POST' && pathname === '/api/auth/google') {
      const body = await readBody(req);
      const targetEmail = String(body.email || 'santri@akademitm.id').trim().toLowerCase();
      let user = db.prepare('SELECT * FROM users WHERE email = ?').get(targetEmail);
      if (!user) {
        const newId = uid('usr');
        db.prepare(`
          INSERT INTO users (id, name, email, password_hash, whatsapp, role, utm_source)
          VALUES (?, ?, ?, ?, ?, 'santri', 'google_oauth')
        `).run(newId, body.name || 'Santri Google', targetEmail, hashPassword(crypto.randomBytes(12).toString('hex')), body.whatsapp || '0812-0000-1446');
        user = db.prepare('SELECT * FROM users WHERE id = ?').get(newId);
      }
      const { cookie } = createSession(user.id);
      return sendJson(res, 200, { ok: true, authenticated: true, ...getUserStateBundle(user.id) }, { 'Set-Cookie': cookie });
    }

    if (method === 'POST' && pathname === '/api/auth/logout') {
      if (session.token) db.prepare('DELETE FROM sessions WHERE token = ?').run(session.token);
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': `${SESSION_COOKIE}=; Path=/; HttpOnly; Max-Age=0` });
    }

    if (method === 'PATCH' && pathname === '/api/auth/profile') {
      const body = await readBody(req);
      const cur = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
      if (!cur) return sendJson(res, 404, { error: 'User tidak ditemukan' });
      const name = String(body.name ?? cur.name).trim() || cur.name;
      const whatsapp = String(body.whatsapp ?? cur.whatsapp).trim();
      // Security: NEVER allow client to self-escalate role via profile endpoint!
      db.prepare('UPDATE users SET name = ?, whatsapp = ? WHERE id = ?').run(name, whatsapp, userId);
      return sendJson(res, 200, { ok: true, ...getUserStateBundle(userId) });
    }

    // 3. PROGRAMS & KITAB PDF CATALOG (PRD 4.1)
    if (method === 'GET' && pathname === '/api/programs') {
      const track = urlObj.searchParams.get('track') || 'all';
      const status = urlObj.searchParams.get('status') || 'all';
      const q = (urlObj.searchParams.get('q') || '').trim().toLowerCase();
      const sort = urlObj.searchParams.get('sort') || 'default';

      let rows = db.prepare('SELECT * FROM programs ORDER BY CAST(flyer_no AS INTEGER) ASC, created_at ASC').all();
      rows = rows.filter(p => {
        if (track === 'bundle') return p.type === 'Bundling';
        if (track !== 'all' && p.curriculum_track !== track) return false;
        if (status !== 'all' && p.status_key !== status) return false;
        if (q) {
          const hay = `${p.title} ${p.arabic_title} ${p.author} ${p.synopsis} ${p.track_label}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (sort === 'price-asc') rows.sort((a, b) => a.price - b.price);
      else if (sort === 'price-desc') rows.sort((a, b) => b.price - a.price);
      else if (sort === 'title') rows.sort((a, b) => a.title.localeCompare(b.title));

      return sendJson(res, 200, { total: rows.length, programs: rows.map(formatProgramRow) });
    }

    if (method === 'GET' && pathname.startsWith('/api/programs/')) {
      const key = decodeURIComponent(pathname.slice('/api/programs/'.length));
      const row = db.prepare('SELECT * FROM programs WHERE id = ? OR slug = ?').get(key, key);
      if (!row) return sendJson(res, 404, { error: 'Program tidak ditemukan' });
      return sendJson(res, 200, { program: formatProgramRow(row) });
    }

    if (method === 'GET' && pathname === '/api/kitabs') {
      const rows = db.prepare('SELECT * FROM kitab_pdfs ORDER BY created_at ASC').all();
      const enrolled = new Set(db.prepare('SELECT program_id FROM enrollments WHERE user_id = ? AND payment_status = ?').all(userId, 'paid').map(r => r.program_id));
      return sendJson(res, 200, {
        total: rows.length,
        kitabs: rows.map(k => ({
          ...formatKitabRow(k),
          canDownload: Boolean(k.is_public) || enrolled.has(k.program_id)
        }))
      });
    }

    if (method === 'GET' && /^\/api\/kitabs\/[^/]+\/download$/.test(pathname)) {
      const kitabId = pathname.split('/')[3];
      const k = db.prepare('SELECT * FROM kitab_pdfs WHERE id = ?').get(kitabId);
      if (!k) return sendJson(res, 404, { error: 'Kitab tidak ditemukan' });
      const enrolled = db.prepare('SELECT 1 FROM enrollments WHERE user_id = ? AND program_id = ? AND payment_status = ?').get(userId, k.program_id, 'paid');
      if (!k.is_public && !enrolled && session.user?.role !== 'admin') {
        return sendJson(res, 403, { error: 'Kitab ini khusus peserta terdaftar. Silakan daftar kelas terkait terlebih dahulu.' });
      }
      // Return a crisp printable Matan Kitab Arab + Terjemah document (XSS-escaped!)
      const docHtml = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${escapeHtml(k.title)} — Akademi Taufiqul Mubtadiin</title>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:wght@500;600&family=Amiri:wght@400;700&family=Hanken+Grotesk:wght@400;600&display=swap" rel="stylesheet">
<style>body{font-family:'Hanken Grotesk',sans-serif;background:#faf5e8;color:#16120c;margin:0;padding:42px}
.sheet{max-width:780px;margin:0 auto;background:#fffdf7;border:1.5px solid #c99a4a;border-radius:16px;padding:40px 44px}
.hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #d9c597;padding-bottom:16px;margin-bottom:24px}
.ar{font-family:'Amiri',serif;direction:rtl;text-align:right;font-size:28px;line-height:2.1;background:#f7efe0;padding:20px 24px;border-radius:12px;border-right:4px solid #c99a4a}
.id{font-size:16px;line-height:1.75;color:#332b22;margin-top:18px}
@media print{body{background:#fff;padding:0}.no-print{display:none}}</style></head>
<body><div class="sheet"><div class="hdr"><div><strong style="color:#8a6112;letter-spacing:.08em;font-size:12px">AKADEMI TAUFIQUL MUBTADIIN</strong>
<h1 style="font-family:'Newsreader',serif;margin:4px 0 0;font-size:28px">${escapeHtml(k.title)}</h1><p style="margin:4px 0 0;color:#665a47;font-size:14px">${escapeHtml(k.author)} · ${Number(k.pages || 0)} Halaman</p></div>
<button class="no-print" onclick="window.print()" style="background:#111;color:#f9dc95;border:1px solid #c99a4a;padding:10px 18px;border-radius:10px;cursor:pointer;font-weight:600">Cetak / Simpan PDF</button></div>
<p style="font-family:'Amiri',serif;font-size:32px;text-align:center;color:#7d5514;margin:0 0 20px">${escapeHtml(k.arabic_title)}</p>
<div class="ar">${escapeHtml(k.excerpt_ar)}</div><p class="id"><strong>Terjemah Indonesia:</strong><br>${escapeHtml(k.excerpt_id)}</p>
<p style="margin-top:34px;padding-top:14px;border-top:1px solid #e6d7b5;font-size:12px;color:#786a54;display:flex;justify-content:space-between"><span>Menyelaraskan Iman, Islam, dan Ihsan</span><span>Pustaka Digital Akademi Taufiqul Mubtadiin</span></p></div></body></html>`;
      return sendHtml(res, 200, docHtml);
    }

    // 4. PROMO VALIDATION, CHECKOUT & PAYMENT WEBHOOK (PRD 4.1 & 4.5)
    if (method === 'POST' && pathname === '/api/promos/validate') {
      const body = await readBody(req);
      const code = String(body.code || '').trim().toUpperCase();
      const promo = db.prepare('SELECT code, discount_pct, description FROM promo_codes WHERE code = ? AND active = 1').get(code);
      if (!promo) return sendJson(res, 404, { valid: false, error: 'Kode promo tidak dikenali. Gunakan TAUFQ25, TASISBUNDLE, atau RAMADHAN15.' });
      return sendJson(res, 200, { valid: true, ...promo });
    }

    if (method === 'POST' && pathname === '/api/checkout') {
      const body = await readBody(req);
      const programId = String(body.programId || '').trim();
      const prog = db.prepare('SELECT * FROM programs WHERE id = ? OR slug = ?').get(programId, programId);
      if (!prog) return sendJson(res, 404, { error: 'Program kelas tidak ditemukan.' });

      const name = String(body.name || session.user?.name || '').trim();
      const whatsapp = String(body.whatsapp || session.user?.whatsapp || '').trim();
      const email = String(body.email || session.user?.email || '').trim().toLowerCase();
      const paymentMethod = String(body.paymentMethod || 'QRIS').trim();
      const promoCode = String(body.promoCode || '').trim().toUpperCase();
      const utmSource = String(body.utmSource || session.user?.utm_source || 'whatsapp').trim();

      if (!name || !whatsapp) return sendJson(res, 400, { error: 'Nama lengkap dan nomor WhatsApp wajib diisi.' });

      // Update santri contact details
      db.prepare('UPDATE users SET name = ?, whatsapp = ? WHERE id = ?').run(name, whatsapp, userId);

      // Validate promo code server-side (never trust client price!)
      let discountPct = 0;
      let validPromo = '';
      if (promoCode) {
        const promo = db.prepare('SELECT code, discount_pct FROM promo_codes WHERE code = ? AND active = 1').get(promoCode);
        if (promo) { discountPct = promo.discount_pct; validPromo = promo.code; }
      }
      const baseAmount = prog.price;
      const discountAmount = Math.round((baseAmount * discountPct) / 100);
      const finalAmount = Math.max(0, baseAmount - discountAmount);
      const orderId = uid('ord');
      const invoiceNo = `INV-ATM-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
      const payStatus = body.mode === 'pending' ? 'pending' : 'paid';
      const nowIso = new Date().toISOString();

      db.exec('BEGIN');
      try {
        db.prepare(`
          INSERT INTO orders
          (id, invoice_no, user_id, program_id, program_title, base_amount, discount_code,
           discount_amount, amount, payment_method, payment_status, utm_source, paid_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          orderId, invoiceNo, userId, prog.id, prog.title, baseAmount, validPromo,
          discountAmount, finalAmount, paymentMethod, payStatus, utmSource,
          payStatus === 'paid' ? nowIso : null
        );

        if (payStatus === 'paid') {
          grantProgramEnrollment(db, userId, prog.id, orderId, nowIso);
        }
        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }

      return sendJson(res, 201, {
        ok: true,
        order: {
          orderId,
          invoiceNo,
          programId: prog.id,
          title: prog.title,
          baseAmount,
          discountCode: validPromo,
          discountAmount,
          amount: finalAmount,
          method: paymentMethod,
          paymentStatus: payStatus,
          zoomUrl: prog.zoom_link,
          waGroupUrl: prog.wa_group_link,
          studyUrl: `belajar.html?lesson=${prog.lesson_id}`
        },
        state: getUserStateBundle(userId)
      });
    }

    // Payment Gateway Webhook Receiver (Midtrans / Xendit / Mayar compatible)
    if (method === 'POST' && pathname === '/api/webhooks/payment') {
      const body = await readBody(req);
      const secret = process.env.PAYMENT_WEBHOOK_SECRET || '';
      if (secret) {
        const sig = req.headers['x-webhook-signature'] || '';
        const expected = crypto.createHmac('sha256', secret).update(JSON.stringify(body)).digest('hex');
        if (sig !== expected) return sendJson(res, 401, { error: 'Signature webhook tidak valid.' });
      }
      const invoice = String(body.invoice_no || body.order_id || '').trim();
      const status = String(body.status || 'paid').toLowerCase();
      const ord = db.prepare('SELECT * FROM orders WHERE invoice_no = ? OR id = ?').get(invoice, invoice);
      if (!ord) return sendJson(res, 404, { error: 'Order tidak ditemukan.' });

      if (status === 'paid' || status === 'settlement' || status === 'capture') {
        const nowIso = new Date().toISOString();
        db.prepare('UPDATE orders SET payment_status = ?, paid_at = ? WHERE id = ?').run('paid', nowIso, ord.id);
        grantProgramEnrollment(db, ord.user_id, ord.program_id, ord.id, nowIso);
      } else if (status === 'expired' || status === 'cancel') {
        db.prepare('UPDATE orders SET payment_status = ? WHERE id = ?').run('expired', ord.id);
      }
      return sendJson(res, 200, { ok: true, invoice_no: ord.invoice_no, processed_status: status });
    }

    // 5. STUDY WORKSPACE, PROGRESS, EVENTS, BOOKMARKS & TRANSLATION (PRD 4.2, 4.3, 6.1)
    if (method === 'GET' && pathname === '/api/lessons') {
      const list = db.prepare('SELECT id, program_id, program_slug, title, teacher, youtube_id, duration_sec, kitab_title, sync_status FROM lessons ORDER BY created_at ASC').all();
      return sendJson(res, 200, { total: list.length, lessons: list });
    }

    if (method === 'GET' && /^\/api\/lessons\/[^/]+$/.test(pathname)) {
      const lessonId = decodeURIComponent(pathname.split('/')[3]);
      const payload = getLessonPayload(lessonId, userId);
      if (!payload) return sendJson(res, 404, { error: 'Sesi pelajaran tidak ditemukan.' });
      return sendJson(res, 200, payload);
    }

    if (method === 'PUT' && /^\/api\/lessons\/[^/]+\/progress$/.test(pathname)) {
      const lessonId = decodeURIComponent(pathname.split('/')[3]);
      const body = await readBody(req);
      const pos = Math.max(0, Math.floor(Number(body.position_sec) || 0));
      const lsn = db.prepare('SELECT id, program_id, duration_sec FROM lessons WHERE id = ?').get(lessonId);
      if (!lsn) return sendJson(res, 404, { error: 'Sesi tidak ditemukan' });

      db.prepare(`
        INSERT INTO user_playback_state (user_id, lesson_id, position_sec, updated_at)
        VALUES (?, ?, ?, datetime('now'))
        ON CONFLICT(user_id, lesson_id) DO UPDATE SET position_sec = excluded.position_sec, updated_at = datetime('now')
      `).run(userId, lessonId, pos);

      const pct = Math.min(100, Math.round((pos / Math.max(1, lsn.duration_sec)) * 100));
      if (lsn.program_id) {
        db.prepare('UPDATE enrollments SET progress_pct = MAX(progress_pct, ?) WHERE user_id = ? AND program_id = ?')
          .run(pct, userId, lsn.program_id);
      }
      return sendJson(res, 200, { ok: true, lesson_id: lessonId, position_sec: pos, progress_pct: pct });
    }

    if (method === 'POST' && /^\/api\/lessons\/[^/]+\/complete$/.test(pathname)) {
      const lessonId = decodeURIComponent(pathname.split('/')[3]);
      const lsn = db.prepare('SELECT id, program_id, duration_sec FROM lessons WHERE id = ?').get(lessonId);
      if (!lsn) return sendJson(res, 404, { error: 'Sesi tidak ditemukan' });

      db.prepare(`
        INSERT INTO user_playback_state (user_id, lesson_id, position_sec, updated_at)
        VALUES (?, ?, ?, datetime('now'))
        ON CONFLICT(user_id, lesson_id) DO UPDATE SET position_sec = excluded.position_sec, updated_at = datetime('now')
      `).run(userId, lessonId, lsn.duration_sec);

      let issuedCert = '';
      if (lsn.program_id) {
        const enr = db.prepare('SELECT id, certificate_no FROM enrollments WHERE user_id = ? AND program_id = ?').get(userId, lsn.program_id);
        if (enr) {
          issuedCert = enr.certificate_no || `ATM-SYH-2026-${String(Math.floor(100 + Math.random() * 899))}`;
          db.prepare('UPDATE enrollments SET progress_pct = 100, certificate_no = ? WHERE id = ?').run(issuedCert, enr.id);
        }
      }
      db.prepare(`
        INSERT INTO user_learning_events (id, user_id, lesson_id, event_type, video_timestamp, metadata_json)
        VALUES (?, ?, ?, 'complete', ?, '{}')
      `).run(uid('ev'), userId, lessonId, lsn.duration_sec);

      return sendJson(res, 200, { ok: true, lesson_id: lessonId, progress_pct: 100, certificate_no: issuedCert });
    }

    // Personal Santri Lesson Notes (CRUD)
    if (method === 'GET' && pathname === '/api/notes') {
      const lessonId = urlObj.searchParams.get('lesson_id') || '';
      const rows = lessonId
        ? db.prepare('SELECT * FROM user_lesson_notes WHERE user_id = ? AND lesson_id = ? ORDER BY created_at DESC LIMIT 50').all(userId, lessonId)
        : db.prepare('SELECT * FROM user_lesson_notes WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').all(userId);
      return sendJson(res, 200, { total: rows.length, notes: rows });
    }

    if (method === 'POST' && pathname === '/api/notes') {
      const body = await readBody(req);
      const content = String(body.content || '').trim();
      if (!content) return sendJson(res, 400, { error: 'Isi catatan tidak boleh kosong.' });
      const id = uid('note');
      const lessonId = String(body.lesson_id || 'lsn_risalah_jamiah_01');
      db.prepare(`
        INSERT INTO user_lesson_notes (id, user_id, lesson_id, segment_id, timestamp_sec, content)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, userId, lessonId, String(body.segment_id || ''), Math.max(0, Math.floor(Number(body.timestamp_sec) || 0)), content);
      const created = db.prepare('SELECT * FROM user_lesson_notes WHERE id = ?').get(id);
      return sendJson(res, 201, { ok: true, note: created });
    }

    if (method === 'DELETE' && pathname.startsWith('/api/notes/')) {
      const id = decodeURIComponent(pathname.slice('/api/notes/'.length));
      db.prepare('DELETE FROM user_lesson_notes WHERE id = ? AND user_id = ?').run(id, userId);
      return sendJson(res, 200, { ok: true, deleted: id });
    }

    if (method === 'POST' && pathname === '/api/events') {
      const body = await readBody(req);
      const lessonId = String(body.lesson_id || 'lsn_risalah_jamiah_01');
      const eventType = String(body.event_type || 'play');
      const ts = Math.max(0, Math.floor(Number(body.video_timestamp) || 0));
      const meta = JSON.stringify(body.metadata || {});
      db.prepare(`
        INSERT INTO user_learning_events (id, user_id, lesson_id, event_type, video_timestamp, metadata_json)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(uid('ev'), userId, lessonId, eventType, ts, meta);
      return sendJson(res, 201, { ok: true });
    }

    if (method === 'POST' && pathname === '/api/bookmarks') {
      const body = await readBody(req);
      const id = uid('bm');
      db.prepare(`
        INSERT INTO user_bookmarks (id, user_id, lesson_id, pdf_page, label, timestamp_sec)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, userId, String(body.lessonId || 'lsn_risalah_jamiah_01'), Number(body.page || 1), String(body.label || 'Halaman Kitab'), Number(body.ts || 0));
      return sendJson(res, 201, { ok: true, id, bookmarks: getUserStateBundle(userId).bookmarks });
    }

    if (method === 'DELETE' && pathname.startsWith('/api/bookmarks/')) {
      const id = decodeURIComponent(pathname.slice('/api/bookmarks/'.length));
      db.prepare('DELETE FROM user_bookmarks WHERE id = ? AND user_id = ?').run(id, userId);
      return sendJson(res, 200, { ok: true });
    }

    if (method === 'POST' && pathname === '/api/mindmaps/exports') {
      const body = await readBody(req);
      const id = uid('dmap');
      db.prepare(`
        INSERT INTO user_downloaded_maps (id, user_id, lesson_id, title, style, palette, format)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(id, userId, String(body.lessonId || ''), String(body.title || 'Tasyjir'), String(body.style || 'tasyjir_classic'), String(body.palette || 'obsidian_gold'), String(body.format || 'PNG 2x'));
      db.prepare(`
        INSERT INTO user_learning_events (id, user_id, lesson_id, event_type, video_timestamp, metadata_json)
        VALUES (?, ?, ?, 'mindmap_export', 0, ?)
      `).run(uid('ev'), userId, String(body.lessonId || 'lsn_risalah_jamiah_01'), JSON.stringify({ format: body.format, style: body.style }));
      return sendJson(res, 201, { ok: true, id });
    }

    if (method === 'POST' && pathname === '/api/translate') {
      const body = await readBody(req);
      const result = translateArabicText({
        arabicText: body.arabic_text || body.text || '',
        kitabId: body.kitab_id || '',
        lessonId: body.lesson_id || ''
      });
      if (body.lesson_id) {
        db.prepare(`
          INSERT INTO user_learning_events (id, user_id, lesson_id, event_type, video_timestamp, metadata_json)
          VALUES (?, ?, ?, 'translate', ?, ?)
        `).run(uid('ev'), userId, String(body.lesson_id), Math.floor(Number(body.video_timestamp) || 0), JSON.stringify({ segment_id: body.segment_id || '' }));
      }
      return sendJson(res, 200, result);
    }

    // 6. PENCARI IBARAT (TURATH.IO PROXY + SAVED NOTES) (PRD 4.4)
    if (method === 'GET' && pathname === '/api/ibarat/search') {
      const q = urlObj.searchParams.get('q') || '';
      const category = urlObj.searchParams.get('category') || 'all';
      const data = await searchIbarat({ q, category, userId });
      return sendJson(res, 200, data);
    }

    if (method === 'POST' && pathname === '/api/ibarat/saved') {
      const body = await readBody(req);
      const id = uid('sib');
      db.prepare(`
        INSERT INTO user_saved_ibarat (id, user_id, book_id, book_title, author, volume, page, arabic, translation_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id, userId, Number(body.book_id || 0), String(body.book_title || 'Kitab Turats'),
        String(body.author || ''), Number(body.volume || 1), Number(body.page || 1),
        String(body.arabic || ''), String(body.translation_id || '')
      );
      return sendJson(res, 201, { ok: true, id, savedIbarat: getUserStateBundle(userId).savedIbarat });
    }

    if (method === 'DELETE' && pathname.startsWith('/api/ibarat/saved/')) {
      const id = decodeURIComponent(pathname.slice('/api/ibarat/saved/'.length));
      db.prepare('DELETE FROM user_saved_ibarat WHERE id = ? AND user_id = ?').run(id, userId);
      return sendJson(res, 200, { ok: true });
    }

    // 7. SANTRI DASHBOARD & VERIFIED E-CERTIFICATES (PRD 4.5)
    if (method === 'GET' && pathname === '/api/dashboard/santri') {
      const bundle = getUserStateBundle(userId);
      const allProgs = db.prepare('SELECT * FROM programs').all().map(formatProgramRow);
      const enrolledSet = new Set(bundle.enrolledIds);
      const enrolledPrograms = allProgs.filter(p => enrolledSet.has(p.id));

      const trackStats = ['tasis', 'tatwir', 'tematik'].map(tr => {
        const total = allProgs.filter(p => p.track === tr && p.format !== 'Bundling').length;
        const owned = enrolledPrograms.filter(p => p.track === tr && p.format !== 'Bundling').length;
        return { track: tr, owned, total, pct: total ? Math.round((owned / total) * 100) : 0 };
      });

      const certs = db.prepare(`
        SELECT e.id AS enrollment_id, e.certificate_no, e.paid_at, p.title, p.track_label
        FROM enrollments e JOIN programs p ON p.id = e.program_id
        WHERE e.user_id = ? AND e.certificate_no != ''
      `).all(userId);

      const lastPlayback = db.prepare(`
        SELECT ps.lesson_id, ps.position_sec, l.title, l.duration_sec
        FROM user_playback_state ps JOIN lessons l ON l.id = ps.lesson_id
        WHERE ps.user_id = ? ORDER BY ps.updated_at DESC LIMIT 1
      `).get(userId);

      return sendJson(res, 200, {
        ...bundle,
        enrolledPrograms,
        trackStats,
        certificates: certs,
        continueWatching: lastPlayback || null,
        settings: getSettings()
      });
    }

    if (method === 'GET' && /^\/api\/certificates\/[^/]+$/.test(pathname)) {
      const certKey = decodeURIComponent(pathname.split('/')[3]);
      const row = db.prepare(`
        SELECT e.id, e.certificate_no, e.paid_at, u.name AS student_name, p.title AS program_title, p.track_label
        FROM enrollments e
        JOIN users u ON u.id = e.user_id
        JOIN programs p ON p.id = e.program_id
        WHERE e.id = ? OR e.certificate_no = ?
      `).get(certKey, certKey);
      const student = row?.student_name || session.user?.name || 'Ahmad Fauzan';
      const title = row?.program_title || 'Matan Sullam Taufiq';
      const track = row?.track_label || "Kurikulum Ta'sis";
      const certNo = row?.certificate_no || 'ATM-SYH-2026-084';
      const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>E-Sertifikat ${escapeHtml(certNo)} — Akademi Taufiqul Mubtadiin</title>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:ital,wght@0,500;0,600;1,400&family=Mrs+Saint+Delafield&family=Hanken+Grotesk:wght@400;600&display=swap" rel="stylesheet">
<style>body{margin:0;padding:36px;background:#080807;font-family:'Hanken Grotesk',sans-serif;display:grid;place-items:center;min-height:100vh}
.cert{max-width:860px;width:100%;background:radial-gradient(80% 60% at 50% 10%,rgba(233,184,90,.2),transparent 72%),linear-gradient(180deg,#161512,#0a0a09);color:#fafafa;border:2px solid #c99a4a;border-radius:24px;padding:52px 48px;text-align:center;box-shadow:0 30px 70px rgba(0,0,0,.7)}
.cert img{width:68px;height:68px;object-fit:contain;margin-bottom:14px}
h1{font-family:'Newsreader',serif;font-size:44px;font-weight:500;margin:14px 0 8px;color:#fce8b2}
.sig{font-family:'Mrs Saint Delafield',cursive;font-size:42px;color:#e9b85a;margin:22px 0 6px}
@media print{body{background:#fff;padding:0}.no-print{display:none}}</style></head>
<body><div class="cert"><img src="/shared/logo-akademi-mark.png" alt="Logo Akademi Taufiqul Mubtadiin">
<div style="letter-spacing:.16em;font-size:12px;color:#f9dc95;font-weight:600">AKADEMI TAUFIQUL MUBTADIIN</div>
<p style="color:#b8b2a6;margin:8px 0 2px">Syahadah Khataman Kajian Kitab Turots</p>
<h1>${escapeHtml(student)}</h1>
<p style="font-size:18px;color:#e9b85a;margin:10px 0 18px">Telah menuntaskan kajian <strong>${escapeHtml(title)}</strong> (${escapeHtml(track)})</p>
<p style="color:#a3a19b;font-size:13.5px;max-width:56ch;margin:0 auto">Menyelaraskan Iman, Islam, dan Ihsan · Nomor Verifikasi Resmi: <strong style="color:#fce8b2">${escapeHtml(certNo)}</strong></p>
<div class="sig">Akademi Taufiqul Mubtadiin</div>
<p style="margin:0 0 24px;font-size:12px;color:#8e8a80">Berdiri 1 Ramadhan 2025 · akademitm.id</p>
<button class="no-print" onclick="window.print()" style="background:linear-gradient(180deg,#fbe3a6,#d49a3a);color:#111;border:0;padding:12px 24px;border-radius:10px;font-weight:700;cursor:pointer">Cetak / Simpan PDF</button></div></body></html>`;
      return sendHtml(res, 200, html);
    }

    // 8. ADMIN CMS, SMART PIPELINE & LIVE SQL DATA ANALYST KPIs (STRICTLY PROTECTED BY requireAdmin!)
    if (pathname.startsWith('/api/admin/')) {
      if (!requireAdmin(session, res)) return;
    }

    if (method === 'GET' && pathname === '/api/admin/analytics') {
      // A. Revenue & Funnel KPIs
      const rev = db.prepare(`SELECT COALESCE(SUM(amount), 0) AS revenue, COUNT(*) AS paid_orders FROM orders WHERE payment_status = 'paid'`).get();
      const totalUsers = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
      const bundleCount = db.prepare(`SELECT COUNT(*) AS c FROM orders WHERE program_id = 'prg_bundle_tasis' AND payment_status = 'paid'`).get().c;
      const channelBreakdown = db.prepare(`
        SELECT utm_source AS channel, COUNT(*) AS orders, COALESCE(SUM(amount), 0) AS revenue
        FROM orders WHERE payment_status = 'paid'
        GROUP BY utm_source ORDER BY revenue DESC
      `).all();

      // B. Exact SQL Cohort Query: Ta'sis -> Tatwir Upgrade Rate by Month (PRD 7.3!)
      const cohorts = db.prepare(`
        WITH tasis_alumni AS (
          SELECT e.user_id, SUBSTR(MIN(e.paid_at), 1, 7) AS cohort_month
          FROM enrollments e
          JOIN programs p ON p.id = e.program_id
          WHERE p.curriculum_track = 'tasis' AND e.payment_status = 'paid'
          GROUP BY e.user_id
        ),
        tatwir_upgraders AS (
          SELECT DISTINCT e.user_id
          FROM enrollments e
          JOIN programs p ON p.id = e.program_id
          WHERE p.curriculum_track = 'tatwir' AND e.payment_status = 'paid'
        )
        SELECT
          t.cohort_month,
          COUNT(t.user_id) AS total_tasis_students,
          COUNT(u.user_id) AS upgraded_to_tatwir,
          ROUND(CAST(COUNT(u.user_id) AS REAL) / MAX(1, COUNT(t.user_id)) * 100.0, 1) AS upgrade_rate_pct
        FROM tasis_alumni t
        LEFT JOIN tatwir_upgraders u ON u.user_id = t.user_id
        GROUP BY t.cohort_month
        ORDER BY t.cohort_month DESC
      `).all();

      // C. Exact SQL Friction Score Heatmap: (0.4 * Rewind) + (0.35 * Translate) + (0.25 * Turath) (PRD 7.3!)
      const friction = db.prepare(`
        SELECT
          s.segment_id,
          s.chapter,
          s.start_sec,
          s.pdf_page,
          SUM(CASE WHEN e.event_type = 'rewind' THEN 1 ELSE 0 END) AS rewind_cnt,
          SUM(CASE WHEN e.event_type = 'translate' THEN 1 ELSE 0 END) AS translate_cnt,
          SUM(CASE WHEN e.event_type = 'turath' THEN 1 ELSE 0 END) AS turath_cnt,
          ROUND(
            (0.40 * SUM(CASE WHEN e.event_type = 'rewind' THEN 1 ELSE 0 END)) +
            (0.35 * SUM(CASE WHEN e.event_type = 'translate' THEN 1 ELSE 0 END)) +
            (0.25 * SUM(CASE WHEN e.event_type = 'turath' THEN 1 ELSE 0 END)),
            1
          ) AS friction_score
        FROM lesson_pdf_syncs s
        LEFT JOIN user_learning_events e
          ON e.lesson_id = s.lesson_id
          AND e.video_timestamp BETWEEN s.start_sec AND s.end_sec
        WHERE s.lesson_id = 'lsn_risalah_jamiah_01'
        GROUP BY s.id
        ORDER BY friction_score DESC
      `).all();

      const topIbarat = db.prepare(`
        SELECT query_text, COUNT(*) AS hits FROM ibarat_search_logs
        GROUP BY LOWER(query_text) ORDER BY hits DESC LIMIT 6
      `).all();

      const mindmapExports = db.prepare('SELECT COUNT(*) AS c FROM user_downloaded_maps').get().c;

      return sendJson(res, 200, {
        summary: {
          totalRevenue: rev.revenue,
          paidOrders: rev.paid_orders,
          totalStudents: totalUsers,
          bundleAttachmentPct: rev.paid_orders ? Math.round((bundleCount / rev.paid_orders) * 100) : 0,
          mindmapExports
        },
        channelBreakdown,
        cohorts,
        friction,
        topIbarat
      });
    }

    if (method === 'GET' && pathname === '/api/admin/review-studio') {
      const rows = db.prepare(`
        SELECT s.*, l.title AS lesson_title
        FROM lesson_pdf_syncs s
        JOIN lessons l ON l.id = s.lesson_id
        ORDER BY s.verified_by_admin ASC, s.ai_confidence_score ASC, s.sequence_no ASC
      `).all();
      const jobs = db.prepare('SELECT * FROM ingestion_jobs ORDER BY created_at DESC LIMIT 10').all().map(j => ({
        ...j,
        steps: JSON.parse(j.steps_json || '[]')
      }));
      return sendJson(res, 200, {
        segments: rows.map(s => ({
          db_id: s.id,
          lesson_id: s.lesson_id,
          lesson_title: s.lesson_title,
          segment_id: s.segment_id,
          chapter: s.chapter,
          start_sec: s.start_sec,
          end_sec: s.end_sec,
          pdf_page: s.pdf_page,
          arabic_text: s.arabic_text,
          translation_id: s.translation_id,
          ai_confidence: s.ai_confidence_score,
          verified_by_admin: Boolean(s.verified_by_admin)
        })),
        jobs
      });
    }

    if (method === 'PATCH' && /^\/api\/admin\/segments\/[^/]+\/verify$/.test(pathname)) {
      const segDbId = decodeURIComponent(pathname.split('/')[4]);
      const body = await readBody(req);
      const seg = db.prepare('SELECT * FROM lesson_pdf_syncs WHERE id = ? OR segment_id = ?').get(segDbId, segDbId);
      if (!seg) return sendJson(res, 404, { error: 'Segmen tidak ditemukan' });
      const nextTrans = body.translation_id ? String(body.translation_id) : seg.translation_id;
      db.prepare('UPDATE lesson_pdf_syncs SET verified_by_admin = 1, translation_id = ? WHERE id = ?').run(nextTrans, seg.id);
      // If all segments of this lesson are verified, mark lesson published
      const unverified = db.prepare('SELECT COUNT(*) AS c FROM lesson_pdf_syncs WHERE lesson_id = ? AND verified_by_admin = 0').get(seg.lesson_id).c;
      if (unverified === 0) {
        db.prepare('UPDATE lessons SET sync_status = ? WHERE id = ?').run('published', seg.lesson_id);
        db.prepare('UPDATE lesson_mindmaps SET is_reviewed_by_admin = 1 WHERE lesson_id = ?').run(seg.lesson_id);
      }
      return sendJson(res, 200, { ok: true, id: seg.id, verified_by_admin: true, remaining_unverified: unverified });
    }

    if (method === 'POST' && pathname === '/api/admin/pipeline/ingest') {
      const body = await readBody(req);
      const result = runIngestionPipeline({
        title: body.title,
        programId: body.programId,
        teacher: body.teacher,
        youtubeUrl: body.youtubeUrl,
        kitabTitle: body.kitabTitle,
        kitabAuthor: body.kitabAuthor,
        durationSec: body.durationSec,
        rawSegments: body.segments,
        createdBy: userId
      });
      return sendJson(res, 201, { ok: true, ...result });
    }

    if (method === 'POST' && pathname === '/api/admin/programs') {
      const body = await readBody(req);
      const title = String(body.title || '').trim();
      const author = String(body.author || '').trim();
      const track = ['live', 'tasis', 'tatwir', 'tematik'].includes(body.track) ? body.track : 'tasis';
      const price = Math.max(0, Number(body.price) || 55000);
      if (!title || !author) return sendJson(res, 400, { error: 'Judul kitab dan nama muallif wajib diisi.' });

      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Math.floor(10 + Math.random() * 89);
      const id = 'prg_' + slug.replace(/-/g, '_');
      const count = db.prepare('SELECT COUNT(*) AS c FROM programs').get().c;
      const trackLabels = { live: 'Live Zoom', tasis: "Ta'sis", tatwir: 'Tatwir', tematik: 'Tematik' };
      const format = track === 'live' ? 'Live Zoom' : 'Rekaman';

      db.prepare(`
        INSERT INTO programs
        (id, slug, title, arabic_title, cover_image, flyer_no, flyer_layout, edition_tag, motif,
         schedule, author, curriculum_track, track_label, type, format_detail, status, status_key,
         price, sessions_count, lesson_id, synopsis)
        VALUES (?, ?, ?, ?, 'shared/kitab-covers/langkah-belajar-fikih-pemula.png', ?, 'editorial-split', ?, 'octagram',
                ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'lsn_risalah_jamiah_01', ?)
      `).run(
        id, slug, title, String(body.arabicTitle || 'متن الكتاب التراثي'),
        String(count + 1).padStart(2, '0'), `${trackLabels[track].toUpperCase()} · BARU`,
        String(body.schedule || 'Akses Rekaman Selamanya'), author, track, trackLabels[track],
        format, String(body.formatDetail || '6 Sesi · PDF Arab + Terjemah · Tasyjir'),
        track === 'live' ? 'Pendaftaran Dibuka' : 'Akses Selamanya',
        track === 'live' ? 'open' : 'lifetime',
        price, Number(body.sessions || 6),
        String(body.synopsis || 'Program baru diterbitkan melalui Admin CMS Akademi Taufiqul Mubtadiin.')
      );
      const created = db.prepare('SELECT * FROM programs WHERE id = ?').get(id);
      return sendJson(res, 201, { ok: true, program: formatProgramRow(created) });
    }

    if (method === 'PUT' && pathname.startsWith('/api/admin/programs/')) {
      const id = decodeURIComponent(pathname.slice('/api/admin/programs/'.length));
      const existing = db.prepare('SELECT * FROM programs WHERE id = ?').get(id);
      if (!existing) return sendJson(res, 404, { error: 'Program tidak ditemukan.' });
      const body = await readBody(req);
      const track = ['live', 'tasis', 'tatwir', 'tematik'].includes(body.track) ? body.track : existing.curriculum_track;
      const trackLabels = { live: 'Live Zoom', tasis: "Ta'sis", tatwir: 'Tatwir', tematik: 'Tematik' };
      db.prepare(`
        UPDATE programs
        SET title = ?, arabic_title = ?, author = ?, curriculum_track = ?, track_label = ?,
            price = ?, schedule = ?, quota_total = ?, zoom_link = ?, wa_group_link = ?, synopsis = ?
        WHERE id = ?
      `).run(
        String(body.title ?? existing.title).trim() || existing.title,
        String(body.arabicTitle ?? existing.arabic_title).trim(),
        String(body.author ?? existing.author).trim() || existing.author,
        track,
        trackLabels[track] || existing.track_label,
        body.price !== undefined ? Math.max(0, Number(body.price) || 0) : existing.price,
        String(body.schedule ?? existing.schedule).trim(),
        body.quotaTotal !== undefined ? Math.max(1, Number(body.quotaTotal) || existing.quota_total) : existing.quota_total,
        String(body.zoomUrl ?? existing.zoom_link).trim(),
        String(body.waGroupUrl ?? existing.wa_group_link).trim(),
        String(body.synopsis ?? existing.synopsis).trim(),
        id
      );
      const updated = db.prepare('SELECT * FROM programs WHERE id = ?').get(id);
      return sendJson(res, 200, { ok: true, program: formatProgramRow(updated) });
    }

    if (method === 'DELETE' && pathname.startsWith('/api/admin/programs/')) {
      const id = decodeURIComponent(pathname.slice('/api/admin/programs/'.length));
      db.prepare('DELETE FROM programs WHERE id = ?').run(id);
      return sendJson(res, 200, { ok: true, deleted: id });
    }

    if (method === 'PATCH' && /^\/api\/admin\/orders\/[^/]+\/status$/.test(pathname)) {
      const orderId = decodeURIComponent(pathname.split('/')[4]);
      const body = await readBody(req);
      const nextStatus = ['paid', 'pending', 'expired'].includes(body.status) ? body.status : 'paid';
      const ord = db.prepare('SELECT * FROM orders WHERE id = ? OR invoice_no = ?').get(orderId, orderId);
      if (!ord) return sendJson(res, 404, { error: 'Transaksi tidak ditemukan.' });
      const nowIso = new Date().toISOString();
      db.prepare('UPDATE orders SET payment_status = ?, paid_at = ? WHERE id = ?').run(
        nextStatus, nextStatus === 'paid' ? (ord.paid_at || nowIso) : ord.paid_at, ord.id
      );
      if (nextStatus === 'paid') {
        grantProgramEnrollment(db, ord.user_id, ord.program_id, ord.id, nowIso);
      }
      return sendJson(res, 200, { ok: true, id: ord.id, invoice_no: ord.invoice_no, payment_status: nextStatus });
    }

    if (method === 'GET' && pathname === '/api/admin/enrollments') {
      const rows = db.prepare(`
        SELECT o.id, o.invoice_no, u.name, u.email, u.whatsapp, o.program_title, o.amount, o.payment_method, o.payment_status, o.utm_source, o.created_at
        FROM orders o JOIN users u ON u.id = o.user_id
        ORDER BY o.created_at DESC LIMIT 50
      `).all();
      return sendJson(res, 200, { total: rows.length, rows });
    }

    if (method === 'GET' && pathname === '/api/admin/export/participants.csv') {
      const rows = db.prepare(`
        SELECT o.invoice_no, u.name, u.email, u.whatsapp, o.program_title, o.amount, o.payment_method, o.payment_status, o.utm_source, o.created_at
        FROM orders o JOIN users u ON u.id = o.user_id
        ORDER BY o.created_at DESC
      `).all();
      const escCsv = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const header = ['Invoice', 'Nama Santri', 'Email', 'WhatsApp', 'Kelas', 'Nominal (Rp)', 'Metode', 'Status', 'Kanal UTM', 'Tanggal'].join(',');
      const body = rows.map(r => [r.invoice_no, r.name, r.email, r.whatsapp, r.program_title, r.amount, r.payment_method, r.payment_status, r.utm_source, r.created_at].map(escCsv).join(',')).join('\r\n');
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="peserta-akademi-taufiqul-mubtadiin.csv"'
      });
      res.end('\uFEFF' + header + '\r\n' + body);
      return;
    }

    if (method === 'PATCH' && pathname === '/api/admin/settings') {
      const body = await readBody(req);
      const upd = db.prepare(`INSERT OR REPLACE INTO academy_settings (key, value_json, updated_at) VALUES (?, ?, datetime('now'))`);
      if (body.externalCheckoutLinks) upd.run('external_checkout_links', JSON.stringify(body.externalCheckoutLinks));
      if (body.communityLinks) upd.run('community_links', JSON.stringify(body.communityLinks));
      if (body.announcement) upd.run('announcement', JSON.stringify(body.announcement));
      return sendJson(res, 200, { ok: true, settings: getSettings() });
    }

    return sendJson(res, 404, { error: `Endpoint tidak ditemukan: ${method} ${pathname}` });
  } catch (err) {
    console.error('[API ERROR]', method, pathname, err);
    return sendJson(res, 500, { error: err.message || 'Terjadi kesalahan pada server.' });
  }
}

function grantProgramEnrollment(db, userId, programId, orderId, paidAtIso) {
  const ins = db.prepare(`
    INSERT INTO enrollments (id, user_id, program_id, order_id, payment_status, progress_pct, paid_at)
    VALUES (?, ?, ?, ?, 'paid', 0, ?)
    ON CONFLICT(user_id, program_id) DO UPDATE SET payment_status = 'paid', order_id = excluded.order_id
  `);
  ins.run(uid('enr'), userId, programId, orderId, paidAtIso);

  // Increment seat quota counter on the program
  db.prepare('UPDATE programs SET quota_filled = MIN(quota_total, quota_filled + 1) WHERE id = ?').run(programId);

  // If Bundling 8 Kitab Ta'sis -> automatically grant access to all 8 Ta'sis programs!
  if (programId === 'prg_bundle_tasis') {
    const tasisProgs = db.prepare(`SELECT id FROM programs WHERE curriculum_track = 'tasis' AND type != 'Bundling'`).all();
    for (const tp of tasisProgs) {
      ins.run(uid('enr'), userId, tp.id, orderId, paidAtIso);
    }
  }
}
