import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { createApp } from '../app.js';
import { seedDatabase } from '../db/seed.js';
import { closeDatabase } from '../db/index.js';
import { env } from '../env.js';

let passed = 0;
let failed = 0;

async function test(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}`);
    console.error(`         ${err instanceof Error ? err.stack || err.message : String(err)}`);
  }
}

async function run() {
  await seedDatabase(true);

  const app = createApp();
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));

  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`\nRunning Express + Drizzle + PostgreSQL + Better Auth API Test Suite on ${baseUrl}\n`);

  let authCookie = '';
  let pendingInvoice = '';
  let createdLessonId = '';
  let createdProgramId = '';

  const extractCookie = (res: Response): string => {
    const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    if (raw.length) {
      return raw.map((c) => c.split(';')[0]).join('; ');
    }
    const single = res.headers.get('set-cookie') || '';
    return single ? single.split(';')[0] : '';
  };

  const api = async (
    endpoint: string,
    opts: { method?: string; headers?: Record<string, string>; body?: unknown } = {}
  ) => {
    const headers: Record<string, string> = {
      Origin: baseUrl,
      ...(opts.headers || {}),
    };
    let bodyStr: string | undefined;
    if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      bodyStr = typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body);
    }
    if (authCookie && !headers.Cookie) headers.Cookie = authCookie;

    const res = await fetch(`${baseUrl}${endpoint}`, {
      method: opts.method || 'GET',
      headers,
      body: bodyStr,
    });
    const ct = res.headers.get('content-type') || '';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: any = ct.includes('application/json') ? await res.json() : await res.text();
    return { status: res.status, headers: res.headers, cookie: extractCookie(res), data };
  };

  try {
    // 1. Health & Config
    await test('GET /api/health — PostgreSQL Drizzle connected & seeded', async () => {
      const r = await api('/api/health');
      assert.equal(r.status, 200);
      assert.equal(r.data.ok, true);
      assert.equal(r.data.database, 'postgresql-drizzle');
      assert.equal(r.data.counts.programs, 18);
      assert.equal(r.data.counts.lessons, 3);
      assert.ok(r.data.counts.users >= 2);
    });

    await test('GET /api/config — public academy metadata & featured event', async () => {
      const r = await api('/api/config');
      assert.equal(r.status, 200);
      assert.ok(r.data.academy.name.includes('Akademi Taufiqul Mubtadiin'));
      assert.ok(r.data.academy.featuredEvent.seatsTotal >= 200);
    });

    // 2. Programs & Kitabs
    await test('GET /api/programs & /api/kitabs — filters and public kitab download', async () => {
      const all = await api('/api/programs');
      assert.equal(all.status, 200);
      assert.equal(all.data.total, 18);

      const tasis = await api('/api/programs?track=tasis');
      assert.equal(tasis.status, 200);
      assert.ok(tasis.data.total >= 8);

      const kitabs = await api('/api/kitabs');
      assert.equal(kitabs.status, 200);
      assert.equal(kitabs.data.total, 8);

      const dl = await api('/api/kitabs/ktb_risalah_jamiah/download');
      assert.equal(dl.status, 200);
      assert.ok(String(dl.data).includes('AKADEMI TAUFIQUL MUBTADIIN'));
    });

    // 3. Better Auth Lifecycle & Privilege Escalation Guard
    await test('Better Auth lifecycle — sign-up, /api/users/me, sign-out, sign-in, profile & prefs', async () => {
      const uniqueEmail = `zaid.${Date.now()}@akademitm.id`;
      const reg = await api('/api/auth/sign-up/email', {
        method: 'POST',
        body: {
          name: 'Zaid Penguji',
          email: uniqueEmail,
          password: 'Password123!',
          whatsapp: '0812-9999-8888',
          utmSource: 'instagram',
          role: 'admin', // Must be ignored (input: false)
        },
      });
      assert.equal(reg.status, 200, `sign-up failed (${reg.status}): ${JSON.stringify(reg.data)}`);
      assert.ok(reg.cookie.length > 0);
      authCookie = reg.cookie;

      const me = await api('/api/users/me');
      assert.equal(me.status, 200);
      assert.equal(me.data.authenticated, true);
      assert.equal(me.data.user.email, uniqueEmail);
      assert.equal(me.data.user.role, 'santri');

      const out = await api('/api/auth/sign-out', { method: 'POST', body: {} });
      assert.equal(out.status, 200);
      authCookie = '';

      const badLogin = await api('/api/auth/sign-in/email', {
        method: 'POST',
        body: { email: 'santri@akademitm.id', password: 'WrongPassword!' },
      });
      assert.ok(badLogin.status === 401 || badLogin.status === 400);

      const login = await api('/api/auth/sign-in/email', {
        method: 'POST',
        body: { email: 'santri@akademitm.id', password: 'Santri123!' },
      });
      assert.equal(login.status, 200);
      authCookie = login.cookie;

      const prof = await api('/api/users/profile', {
        method: 'PATCH',
        body: { name: 'Ahmad Fauzan', whatsapp: '0812-0000-1446' },
      });
      assert.equal(prof.status, 200);
      assert.equal(prof.data.user.role, 'santri');

      const prefs = await api('/api/users/preferences', {
        method: 'PATCH',
        body: { showHarakat: true, arabicSize: 'large' },
      });
      assert.equal(prefs.status, 200);
      assert.equal(prefs.data.study_prefs.arabicSize, 'large');
    });

    await test('RBAC Guards — /api/admin/* blocks unauthenticated (401) & santri (403)', async () => {
      const santriTry = await api('/api/admin/analytics');
      assert.equal(santriTry.status, 403);

      const saved = authCookie;
      authCookie = '';
      const anonTry = await api('/api/admin/analytics');
      assert.equal(anonTry.status, 401);
      authCookie = saved;
    });

    // 4. Promos, Checkout (with addon_print) & Payment Webhook
    await test('Commerce — promo validate, checkout with addon_print, HMAC webhook & Ta\'sis bundle', async () => {
      const promo = await api('/api/promos/validate', {
        method: 'POST',
        body: { code: 'taufq25' },
      });
      assert.equal(promo.status, 200);
      assert.equal(promo.data.discount_pct, 25);

      const co = await api('/api/checkout', {
        method: 'POST',
        body: {
          program_id: 'prg_bidayatul_hidayah',
          name: 'Ahmad Fauzan',
          whatsapp: '0812-0000-1446',
          payment_method: 'QRIS',
          promo_code: 'TAUFQ25',
          addon_print: true,
          mode: 'pending',
        },
      });
      assert.equal(co.status, 201);
      assert.equal(co.data.order.paymentStatus, 'pending');
      assert.equal(co.data.order.addonPrint, true);
      assert.equal(co.data.order.addonAmount, 85000);
      pendingInvoice = co.data.order.invoice_no;

      const whBody = JSON.stringify({ invoice_no: pendingInvoice, status: 'settlement' });
      const whHeaders: Record<string, string> = {};
      if (env.PAYMENT_WEBHOOK_SECRET) {
        whHeaders['x-webhook-signature'] = crypto
          .createHmac('sha256', env.PAYMENT_WEBHOOK_SECRET)
          .update(whBody)
          .digest('hex');
      }
      const wh = await api('/api/webhooks/payment', {
        method: 'POST',
        headers: whHeaders,
        body: whBody,
      });
      assert.equal(wh.status, 200);

      const me = await api('/api/users/me');
      assert.ok(me.data.enrolledIds.includes('prg_bidayatul_hidayah'));

      const bdl = await api('/api/checkout', {
        method: 'POST',
        body: {
          program_id: 'prg_bundle_tasis',
          name: 'Ahmad Fauzan',
          whatsapp: '0812-0000-1446',
          payment_method: 'Virtual Account',
          promo_code: 'TASISBUNDLE',
        },
      });
      assert.equal(bdl.status, 201);
      assert.ok(bdl.data.state.enrolledIds.length >= 9);
    });

    // 5. Study Workspace & Ibarat
    await test('Study workspace — lessons, progress, notes, bookmarks, mindmap export, translate & complete', async () => {
      const detail = await api('/api/lessons/lsn_risalah_jamiah_01');
      assert.equal(detail.status, 200);
      assert.equal(detail.data.lesson.segments.length, 6);
      assert.equal(detail.data.sync_segments.length, 6);

      const prog = await api('/api/lessons/lsn_risalah_jamiah_01/progress', {
        method: 'PUT',
        body: { position_sec: 1290 },
      });
      assert.equal(prog.status, 200);

      const note = await api('/api/notes', {
        method: 'POST',
        body: { lesson_id: 'lsn_risalah_jamiah_01', timestamp_sec: 420, body: 'Catatan faidah' },
      });
      assert.equal(note.status, 201);

      const bm = await api('/api/bookmarks', {
        method: 'POST',
        body: { lesson_id: 'lsn_risalah_jamiah_01', pdf_page: 4, label: 'Bab Wudhu', timestamp_sec: 1281 },
      });
      assert.equal(bm.status, 201);

      const exp = await api('/api/mindmaps/exports', {
        method: 'POST',
        body: { lesson_id: 'lsn_risalah_jamiah_01', format: 'svg', style: 'tasyjir_classic', palette: 'obsidian_gold' },
      });
      assert.equal(exp.status, 201);

      const tr = await api('/api/translate', {
        method: 'POST',
        body: { arabic_text: 'فُرُوضُ الْوُضُوءِ سِتَّةٌ', lesson_id: 'lsn_risalah_jamiah_01' },
      });
      assert.equal(tr.status, 200);
      assert.ok(tr.data.translation_id.length > 5);

      const comp = await api('/api/lessons/lsn_risalah_jamiah_01/complete', { method: 'POST' });
      assert.equal(comp.status, 200);
      assert.equal(comp.data.progress_pct, 100);
      assert.ok(comp.data.certificate_no);

      const ib = await api('/api/ibarat/search?q=niat+wudhu&category=Fikih');
      assert.equal(ib.status, 200);
      assert.ok(ib.data.total >= 1);
    });

    // 6. Santri Dashboard & Certificate
    await test('GET /api/dashboard/santri & /api/certificates/:key', async () => {
      const dash = await api('/api/dashboard/santri');
      assert.equal(dash.status, 200);
      assert.equal(dash.data.trackStats.length, 3);

      const cert = await api('/api/certificates/ATM-SYH-2026-084');
      assert.equal(cert.status, 200);
      assert.ok(String(cert.data).includes('Syahadah Khataman'));
    });

    // 7. Admin CMS & PostgreSQL CTE Analytics
    await test('Admin Auth & CMS — analytics CTEs, review studio, pipeline ingest, CRUD & CSV', async () => {
      const adm = await api('/api/auth/sign-in/email', {
        method: 'POST',
        body: { email: 'admin@akademitm.id', password: 'Admin123!' },
      });
      assert.equal(adm.status, 200, `admin sign-in failed (${adm.status}): ${JSON.stringify(adm.data)}`);
      authCookie = adm.cookie;

      const an = await api('/api/admin/analytics');
      assert.equal(an.status, 200);
      assert.ok(an.data.summary.totalRevenue > 0);
      assert.ok(an.data.summary.totalUsers >= 2);
      assert.ok(an.data.cohorts.length >= 1);
      assert.equal(an.data.frictionHeatmap.length, 6);

      const rs = await api('/api/admin/review-studio');
      assert.equal(rs.status, 200);
      const firstSeg = rs.data.segments[0];
      const v = await api(`/api/admin/segments/${firstSeg.id}/verify`, {
        method: 'PATCH',
        body: { translation_id: firstSeg.translation_id },
      });
      assert.equal(v.status, 200);

      const ing = await api('/api/admin/pipeline/ingest', {
        method: 'POST',
        body: {
          title: 'Safinatun Najah — Sesi Uji 01',
          programId: 'prg_risalah_jamiah',
          teacher: 'Ustadz Penguji',
          youtubeUrl: 'https://www.youtube.com/watch?v=ktsWBxqe66I',
          kitabTitle: 'Matan Safinatun Najah',
          kitabAuthor: 'Syaikh Salim Al-Hadhrami',
          durationSec: 1200,
        },
      });
      assert.equal(ing.status, 201);
      createdLessonId = ing.data.lesson_id;
      const playable = await api(`/api/lessons/${createdLessonId}`);
      assert.equal(playable.status, 200);

      const created = await api('/api/admin/programs', {
        method: 'POST',
        body: { title: 'Matan Ajurumiyah Uji', author: 'Imam Ibnu Ajurrum', track: 'tasis', price: 45000 },
      });
      assert.equal(created.status, 201);
      createdProgramId = created.data.program.id;

      const updated = await api(`/api/admin/programs/${createdProgramId}`, {
        method: 'PUT',
        body: { price: 52000, quotaTotal: 150 },
      });
      assert.equal(updated.status, 200);
      assert.equal(updated.data.program.price, 52000);

      const del = await api(`/api/admin/programs/${createdProgramId}`, { method: 'DELETE' });
      assert.equal(del.status, 200);

      const csv = await api('/api/admin/export/participants.csv');
      assert.equal(csv.status, 200);
      assert.ok(String(csv.data).includes('Invoice,Nama Santri,Email,WhatsApp'));
    });
  } finally {
    server.close();
    await closeDatabase();
  }

  console.log(`\nTest Summary: ${passed} PASS, ${failed} FAIL\n`);
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
