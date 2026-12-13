/* ==========================================================================
   Akademi Taufiqul Mubtadiin — End-to-End Full-Stack API Integration Test Suite
   Boots createAppServer() on an ephemeral port (127.0.0.1:0) against SQLite WAL
   and verifies every PRD module + security guard + static route.
   ========================================================================== */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Isolate integration tests in a fresh temp SQLite database so live workspace data is never mutated
const tempDbPath = path.join(os.tmpdir(), `atm-test-${Date.now()}-${Math.floor(Math.random() * 1e5)}.db`);
process.env.ATM_DB_PATH = tempDbPath;

const { createAppServer } = await import('./index.mjs');
const { seedDatabase } = await import('./seed.mjs');
const { closeDb } = await import('./db.mjs');

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}`);
    console.error(`         ${err.stack || err.message}`);
  }
}

async function run() {
  // Start from a clean, known seeded database state
  seedDatabase(true);

  const { server } = createAppServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`\nMenjalankan Suite Pengujian Full-Stack Akademi Taufiqul Mubtadiin di ${baseUrl}\n`);

  let authCookie = '';
  let pendingInvoice = '';
  let createdLessonId = '';
  let createdProgramId = '';

  const api = async (path, opts = {}) => {
    const headers = { ...(opts.headers || {}) };
    if (opts.body && typeof opts.body === 'object' && !(opts.body instanceof Buffer)) {
      headers['Content-Type'] = 'application/json';
    }
    if (authCookie && !headers.Cookie) headers.Cookie = authCookie;
    const res = await fetch(`${baseUrl}${path}`, {
      ...opts,
      headers,
      body: opts.body && typeof opts.body === 'object' ? JSON.stringify(opts.body) : opts.body
    });
    const ct = res.headers.get('content-type') || '';
    const data = ct.includes('application/json') ? await res.json() : await res.text();
    return { status: res.status, headers: res.headers, data };
  };

  try {
    // 1. Health & Public Config
    await test('GET /api/health — SQLite WAL seeded (18 programs, 3 lessons, users & orders)', async () => {
      const r = await api('/api/health');
      assert.equal(r.status, 200);
      assert.equal(r.data.ok, true);
      assert.equal(r.data.database, 'sqlite-wal');
      assert.equal(r.data.counts.programs, 18);
      assert.equal(r.data.counts.lessons, 3);
      assert.ok(r.data.counts.users >= 2);
      assert.ok(r.data.counts.orders >= 1);
    });

    await test('GET /api/config — Academy meta & external checkout links', async () => {
      const r = await api('/api/config');
      assert.equal(r.status, 200);
      assert.ok(r.data.academy.name.includes('Akademi Taufiqul Mubtadiin'));
      assert.ok(r.data.externalCheckoutLinks && typeof r.data.externalCheckoutLinks === 'object');
      assert.ok(r.data.academy.featuredEvent.seatsTotal >= 200);
    });

    // 2. Programs & Kitab PDFs
    await test('GET /api/programs — returns 18 programs + supports track/q filters', async () => {
      const all = await api('/api/programs');
      assert.equal(all.status, 200);
      assert.equal(all.data.total, 18);

      const tasis = await api('/api/programs?track=tasis');
      assert.equal(tasis.status, 200);
      assert.ok(tasis.data.total >= 8);
      assert.ok(tasis.data.programs.every(p => p.track === 'tasis'));

      const search = await api('/api/programs?q=sullam');
      assert.equal(search.status, 200);
      assert.ok(search.data.programs.some(p => p.slug === 'sullam-taufiq'));
    });

    await test('GET /api/kitabs & /api/kitabs/:id/download — printable kitab HTML', async () => {
      const list = await api('/api/kitabs');
      assert.equal(list.status, 200);
      assert.equal(list.data.total, 8);

      const dl = await api('/api/kitabs/ktb_risalah_jamiah/download');
      assert.equal(dl.status, 200);
      assert.ok(String(dl.data).includes('AKADEMI TAUFIQUL MUBTADIIN'));
    });

    // 3. Full Auth Lifecycle (Register -> Me -> Logout -> Login -> Profile)
    await test('Auth lifecycle — register, session cookie, /me, logout, login, profile update', async () => {
      const reg = await api('/api/auth/register', {
        method: 'POST',
        body: {
          name: 'Zaid Penguji',
          email: 'zaid.test@akademitm.id',
          password: 'Password123!',
          whatsapp: '0812-9999-8888',
          utm_source: 'instagram'
        }
      });
      assert.equal(reg.status, 201);
      assert.equal(reg.data.authenticated, true);
      const setCookie = reg.headers.get('set-cookie') || '';
      assert.ok(setCookie.includes('atm_sid='));
      authCookie = setCookie.split(';')[0];

      const me = await api('/api/auth/me');
      assert.equal(me.status, 200);
      assert.equal(me.data.authenticated, true);
      assert.equal(me.data.user.email, 'zaid.test@akademitm.id');

      const out = await api('/api/auth/logout', { method: 'POST' });
      assert.equal(out.status, 200);
      authCookie = '';

      const badLogin = await api('/api/auth/login', {
        method: 'POST',
        body: { email: 'santri@akademitm.id', password: 'WrongPassword!' }
      });
      assert.equal(badLogin.status, 401);

      const login = await api('/api/auth/login', {
        method: 'POST',
        body: { email: 'santri@akademitm.id', password: 'Santri123!' }
      });
      assert.equal(login.status, 200);
      assert.equal(login.data.authenticated, true);
      assert.equal(login.data.user.email, 'santri@akademitm.id');
      authCookie = (login.headers.get('set-cookie') || '').split(';')[0];

      const prof = await api('/api/auth/profile', {
        method: 'PATCH',
        body: { name: 'Ahmad Fauzan', whatsapp: '0812-0000-1446', role: 'admin' }
      });
      assert.equal(prof.status, 200);
      assert.equal(prof.data.user.name, 'Ahmad Fauzan');
      // Security P0: privilege escalation via profile PATCH must be rejected silently (role stays 'santri')
      assert.equal(prof.data.user.role, 'santri');
    });

    await test('Security P0 — /api/admin/* returns 401/403 for non-admin & XSS is escaped', async () => {
      // Logged in as santri -> must receive 403 Forbidden
      const santriAdminTry = await api('/api/admin/analytics');
      assert.equal(santriAdminTry.status, 403);
      const santriCsvTry = await api('/api/admin/export/participants.csv');
      assert.equal(santriCsvTry.status, 403);

      // Unauthenticated -> must receive 401 Unauthorized
      const savedCookie = authCookie;
      authCookie = '';
      const anonAdminTry = await api('/api/admin/analytics');
      assert.equal(anonAdminTry.status, 401);
      authCookie = savedCookie;

      // XSS protection on E-Certificate HTML
      await api('/api/auth/profile', { method: 'PATCH', body: { name: 'Ahmad <script>alert(1)</script>' } });
      const certXss = await api('/api/certificates/ATM-SYH-2026-084');
      assert.equal(certXss.status, 200);
      assert.ok(!String(certXss.data).includes('<script>alert(1)</script>'));
      assert.ok(String(certXss.data).includes('&lt;script&gt;'));
      await api('/api/auth/profile', { method: 'PATCH', body: { name: 'Ahmad Fauzan' } });
    });

    // 4. Promo, Checkout & Payment Webhook
    await test('POST /api/promos/validate — valid TAUFQ25 (25%) & invalid 404', async () => {
      const ok = await api('/api/promos/validate', { method: 'POST', body: { code: 'taufq25' } });
      assert.equal(ok.status, 200);
      assert.equal(ok.data.valid, true);
      assert.equal(ok.data.discount_pct, 25);

      const bad = await api('/api/promos/validate', { method: 'POST', body: { code: 'TIDAKADA' } });
      assert.equal(bad.status, 404);
    });

    await test('POST /api/checkout & POST /api/webhooks/payment — discount + pending settlement', async () => {
      const co = await api('/api/checkout', {
        method: 'POST',
        body: {
          programId: 'prg_bidayatul_hidayah',
          name: 'Ahmad Fauzan',
          whatsapp: '0812-0000-1446',
          paymentMethod: 'QRIS',
          promoCode: 'TAUFQ25',
          mode: 'pending'
        }
      });
      assert.equal(co.status, 201);
      assert.equal(co.data.order.paymentStatus, 'pending');
      assert.equal(co.data.order.discountCode, 'TAUFQ25');
      assert.ok(co.data.order.amount < co.data.order.baseAmount);
      pendingInvoice = co.data.order.invoiceNo;

      const wh = await api('/api/webhooks/payment', {
        method: 'POST',
        body: { invoice_no: pendingInvoice, status: 'settlement' }
      });
      assert.equal(wh.status, 200);
      assert.equal(wh.data.ok, true);

      const me = await api('/api/auth/me');
      assert.ok(me.data.enrolledIds.includes('prg_bidayatul_hidayah'));

      // Also verify Bundling 8 Kitab Ta'sis unlocks all 8 Ta'sis programs automatically
      const bdl = await api('/api/checkout', {
        method: 'POST',
        body: {
          programId: 'prg_bundle_tasis',
          name: 'Ahmad Fauzan',
          whatsapp: '0812-0000-1446',
          paymentMethod: 'Virtual Account',
          promoCode: 'TASISBUNDLE'
        }
      });
      assert.equal(bdl.status, 201);
      assert.ok(bdl.data.state.enrolledIds.length >= 9);
    });

    // 5. Study Workspace, Playback Resume, Telemetry, Bookmarks, Mind Map Export, Translation
    await test('GET /api/lessons & /api/lessons/lsn_risalah_jamiah_01 — YouTube ktsWBxqe66I + 6 segments', async () => {
      const list = await api('/api/lessons');
      assert.equal(list.status, 200);
      assert.equal(list.data.total, 3);

      const detail = await api('/api/lessons/lsn_risalah_jamiah_01');
      assert.equal(detail.status, 200);
      assert.equal(detail.data.video.youtube_id, 'ktsWBxqe66I');
      assert.equal(detail.data.sync_segments.length, 6);
      assert.ok(detail.data.mindmap.root.children.length >= 3);
    });

    await test('Study actions — PUT progress, POST events/bookmarks/mindmaps/translate', async () => {
      const prog = await api('/api/lessons/lsn_risalah_jamiah_01/progress', {
        method: 'PUT',
        body: { position_sec: 1290 }
      });
      assert.equal(prog.status, 200);
      assert.equal(prog.data.position_sec, 1290);

      const resumed = await api('/api/lessons/lsn_risalah_jamiah_01');
      assert.equal(resumed.data.resume_sec, 1290);

      const ev = await api('/api/events', {
        method: 'POST',
        body: { lesson_id: 'lsn_risalah_jamiah_01', event_type: 'rewind', video_timestamp: 1300 }
      });
      assert.equal(ev.status, 201);

      const bm = await api('/api/bookmarks', {
        method: 'POST',
        body: { lessonId: 'lsn_risalah_jamiah_01', page: 4, label: 'Bab Fardhu Wudhu', ts: 1281 }
      });
      assert.equal(bm.status, 201);
      assert.ok(bm.data.id);

      const exp = await api('/api/mindmaps/exports', {
        method: 'POST',
        body: { lessonId: 'lsn_risalah_jamiah_01', title: 'Risalah Jamiah', style: 'tasyjir_classic', palette: 'obsidian_gold', format: 'PNG 2x' }
      });
      assert.equal(exp.status, 201);

      const tr = await api('/api/translate', {
        method: 'POST',
        body: { arabic_text: 'فُرُوضُ الْوُضُوءِ سِتَّةٌ', lesson_id: 'lsn_risalah_jamiah_01', video_timestamp: 1300 }
      });
      assert.equal(tr.status, 200);
      assert.ok(tr.data.translation_id && tr.data.translation_id.length > 10);

      // New LMS features: Personal Study Notes CRUD + Mark Lesson Complete
      const noteAdd = await api('/api/notes', {
        method: 'POST',
        body: { lesson_id: 'lsn_risalah_jamiah_01', timestamp_sec: 420, content: 'Faidah penting tentang niat wudhu.' }
      });
      assert.equal(noteAdd.status, 201);
      assert.ok(noteAdd.data.note.id);

      const notesList = await api('/api/notes?lesson_id=lsn_risalah_jamiah_01');
      assert.equal(notesList.status, 200);
      assert.ok(notesList.data.notes.some(n => n.id === noteAdd.data.note.id));

      const noteDel = await api(`/api/notes/${noteAdd.data.note.id}`, { method: 'DELETE' });
      assert.equal(noteDel.status, 200);

      const comp = await api('/api/lessons/lsn_risalah_jamiah_01/complete', { method: 'POST' });
      assert.equal(comp.status, 200);
      assert.equal(comp.data.progress_pct, 100);
      assert.ok(comp.data.certificate_no);
    });

    // 6. Pencari Ibarat (Turath Proxy + Category Filter + Saved Ibarat)
    await test('GET /api/ibarat/search & POST /api/ibarat/saved — category filter, Arabic mapping & persistence', async () => {
      const r1 = await api('/api/ibarat/search?q=niat+wudhu&category=Fikih');
      assert.equal(r1.status, 200);
      assert.ok(r1.data.total >= 1);
      assert.ok(r1.data.mapped_arabic.includes('الوضوء'));
      assert.ok(r1.data.results.some(x => x.field === 'Fikih' && x.book_title.includes('Fathul Qarib')));

      // Second identical query verifies stability (and cache hit if Turath returned live data)
      const r2 = await api('/api/ibarat/search?q=niat+wudhu&category=Fikih');
      assert.equal(r2.status, 200);
      assert.ok(r2.data.total >= 1);

      const save = await api('/api/ibarat/saved', {
        method: 'POST',
        body: {
          book_id: 11264,
          book_title: 'Fathul Qarib Al-Mujib',
          author: 'Imam Ibnu Qasim Al-Ghazi',
          volume: 1,
          page: 18,
          arabic: 'فروض الوضوء ستة أشياء',
          translation_id: 'Fardhu wudhu ada enam perkara.'
        }
      });
      assert.equal(save.status, 201);
      assert.ok(save.data.savedIbarat.length >= 1);
    });

    // 7. Santri Dashboard & Printable E-Certificate
    await test('GET /api/dashboard/santri & GET /api/certificates/ATM-SYH-2026-084', async () => {
      const dash = await api('/api/dashboard/santri');
      assert.equal(dash.status, 200);
      assert.ok(dash.data.enrolledPrograms.length >= 4);
      assert.equal(dash.data.trackStats.length, 3);
      assert.ok(dash.data.continueWatching && dash.data.continueWatching.lesson_id === 'lsn_risalah_jamiah_01');

      const cert = await api('/api/certificates/ATM-SYH-2026-084');
      assert.equal(cert.status, 200);
      assert.ok(String(cert.data).includes('Syahadah Khataman'));
      assert.ok(String(cert.data).includes('ATM-SYH-2026-084'));
    });

    // 8. Admin CMS, Live SQL Analytics, Review Studio, 6-Stage Smart Pipeline, CRUD & CSV
    // Authenticate explicitly as Admin first (required by requireAdmin guard!)
    await test('Admin Auth — login as admin@akademitm.id unlocks protected /api/admin/*', async () => {
      const adm = await api('/api/auth/login', {
        method: 'POST',
        body: { email: 'admin@akademitm.id', password: 'Admin123!' }
      });
      assert.equal(adm.status, 200);
      assert.equal(adm.data.user.role, 'admin');
      authCookie = (adm.headers.get('set-cookie') || '').split(';')[0];
    });

    await test('GET /api/admin/analytics — live SQL Ta\'sis->Tatwir cohort & Friction Score Heatmap', async () => {
      const an = await api('/api/admin/analytics');
      assert.equal(an.status, 200);
      assert.ok(an.data.summary.totalRevenue > 0);
      assert.ok(an.data.cohorts.length >= 1);
      assert.ok(typeof an.data.cohorts[0].upgrade_rate_pct === 'number');
      assert.equal(an.data.friction.length, 6);
      assert.ok(an.data.friction[0].friction_score > 0);
    });

    await test('Admin Review Studio & Segment Verification', async () => {
      const rs = await api('/api/admin/review-studio');
      assert.equal(rs.status, 200);
      assert.ok(rs.data.segments.length >= 10);
      const unverified = rs.data.segments.find(s => !s.verified_by_admin) || rs.data.segments[0];

      const v = await api(`/api/admin/segments/${unverified.db_id}/verify`, {
        method: 'PATCH',
        body: { translation_id: unverified.translation_id }
      });
      assert.equal(v.status, 200);
      assert.equal(v.data.verified_by_admin, true);
    });

    await test('POST /api/admin/pipeline/ingest — 6-stage ingestion creates immediately playable lesson', async () => {
      const ing = await api('/api/admin/pipeline/ingest', {
        method: 'POST',
        body: {
          title: 'Safinatun Najah — Sesi Uji 01',
          programId: 'prg_safinatun_najah',
          teacher: 'Ustadz Penguji',
          youtubeUrl: 'https://www.youtube.com/watch?v=ktsWBxqe66I',
          kitabTitle: 'Matan Safinatun Najah',
          kitabAuthor: 'Syaikh Salim bin Sumair Al-Hadhrami',
          durationSec: 1200
        }
      });
      assert.equal(ing.status, 201);
      assert.equal(ing.data.steps.length, 6);
      assert.ok(ing.data.lesson_id);
      createdLessonId = ing.data.lesson_id;

      const playable = await api(`/api/lessons/${createdLessonId}`);
      assert.equal(playable.status, 200);
      assert.equal(playable.data.video.youtube_id, 'ktsWBxqe66I');
      assert.ok(playable.data.sync_segments.length >= 3);
      assert.ok(playable.data.mindmap.root.children.length >= 3);
    });

    await test('Admin Programs CRUD (POST/PUT/DELETE), Order Status PATCH, Settings & CSV', async () => {
      const created = await api('/api/admin/programs', {
        method: 'POST',
        body: { title: 'Matan Ajurumiyah Uji', author: 'Imam Ibnu Ajurrum', track: 'tasis', price: 45000 }
      });
      assert.equal(created.status, 201);
      createdProgramId = created.data.program.id;

      const updated = await api(`/api/admin/programs/${createdProgramId}`, {
        method: 'PUT',
        body: { price: 52000, quotaTotal: 150 }
      });
      assert.equal(updated.status, 200);
      assert.equal(updated.data.program.price, 52000);
      assert.equal(updated.data.program.quotaTotal, 150);

      const del = await api(`/api/admin/programs/${createdProgramId}`, { method: 'DELETE' });
      assert.equal(del.status, 200);

      const ordList = await api('/api/admin/enrollments');
      assert.equal(ordList.status, 200);
      assert.ok(ordList.data.rows.length >= 1);
      const firstOrd = ordList.data.rows[0];
      const ordPatch = await api(`/api/admin/orders/${firstOrd.id}/status`, {
        method: 'PATCH',
        body: { status: 'paid' }
      });
      assert.equal(ordPatch.status, 200);
      assert.equal(ordPatch.data.payment_status, 'paid');

      const csv = await api('/api/admin/export/participants.csv');
      assert.equal(csv.status, 200);
      assert.ok(String(csv.data).includes('Invoice,Nama Santri,Email,WhatsApp'));

      const cfg = await api('/api/config');
      const setRes = await api('/api/admin/settings', {
        method: 'PATCH',
        body: { externalCheckoutLinks: cfg.data.externalCheckoutLinks }
      });
      assert.equal(setRes.status, 200);
    });

    // 9. Static Frontend Assets & Security Guard
    await test('Static files served (200 incl. admin.html) & /server/* blocked (403 Forbidden)', async () => {
      const home = await api('/index.html');
      assert.equal(home.status, 200);
      assert.ok(String(home.data).includes('Akademi Taufiqul Mubtadiin'));

      const adminPage = await api('/admin.html');
      assert.equal(adminPage.status, 200);
      assert.ok(String(adminPage.data).includes('Admin Console') || String(adminPage.data).includes('id="root"'));

      const logo = await api('/shared/logo-akademi-mark.png', { method: 'HEAD' });
      assert.equal(logo.status, 200);

      const blockCode = await api('/server/db.mjs');
      assert.equal(blockCode.status, 403);

      const blockDb = await api('/server/data/akademi.db');
      assert.equal(blockDb.status, 403);

      const blockPkg = await api('/package.json');
      assert.equal(blockPkg.status, 403);
    });
  } finally {
    server.close();
    closeDb();
    for (const suffix of ['', '-wal', '-shm']) {
      try { fs.rmSync(tempDbPath + suffix, { force: true }); } catch { /* ignore */ }
    }
  }

  console.log(`\nRingkasan Pengujian API: ${passed} PASS, ${failed} FAIL\n`);
  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
