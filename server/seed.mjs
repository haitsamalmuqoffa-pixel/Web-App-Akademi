/* ==========================================================================
   Akademi Taufiqul Mubtadiin — Master Database Seeder (Idempotent)
   Imports the exact master catalog, kitabs, and LessonSyncPayloads from
   shared/data.js so Frontend & Backend share ONE single source of truth,
   plus realistic multi-month cohort & friction telemetry for Admin Analytics.
   ========================================================================== */

import { getDb, hashPassword, uid } from './db.mjs';
import {
  EXTERNAL_CHECKOUT_LINKS,
  ACADEMY_META,
  PROGRAMS,
  KITAB_PDFS,
  LESSON_PAYLOADS
} from '../shared/data.js';

export function seedDatabase(force = false) {
  const db = getDb();
  const existingPrograms = db.prepare('SELECT COUNT(*) AS c FROM programs').get().c;
  if (existingPrograms > 0 && !force) {
    return { seeded: false, programs: existingPrograms };
  }

  db.exec('BEGIN');
  try {
    // 1. Promo Codes
    const insPromo = db.prepare(`
      INSERT OR REPLACE INTO promo_codes (code, discount_pct, description, active)
      VALUES (?, ?, ?, 1)
    `);
    insPromo.run('TAUFQ25', 25, 'Potongan 25% spesial santri Akademi Taufiqul Mubtadiin');
    insPromo.run('TASISBUNDLE', 25, 'Potongan 25% bundling Kurikulum Ta\'sis');
    insPromo.run('RAMADHAN15', 15, 'Potongan 15% milad 1 Ramadhan 2025');

    // 2. Academy Settings (External Checkout Links, Community Links, Announcement)
    const insSetting = db.prepare(`
      INSERT OR REPLACE INTO academy_settings (key, value_json, updated_at)
      VALUES (?, ?, datetime('now'))
    `);
    insSetting.run('external_checkout_links', JSON.stringify(EXTERNAL_CHECKOUT_LINKS));
    insSetting.run('community_links', JSON.stringify(ACADEMY_META.community));
    insSetting.run('announcement', JSON.stringify({
      active: true,
      badge: 'Angkatan Aktif · Live Zoom',
      text: 'Pendaftaran Kelas Khataman Kitab Risalah Jami\'ah dibuka — Sabtu & Ahad pukul 20.00 WIB via Zoom.'
    }));

    // 3. Kitab PDFs (8 Kitab)
    const insKitab = db.prepare(`
      INSERT OR REPLACE INTO kitab_pdfs
      (id, title, arabic_title, author, track, pages, access_label, is_public, program_id, file_url, ocr_status, excerpt_ar, excerpt_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?, ?)
    `);
    for (const k of KITAB_PDFS) {
      insKitab.run(
        k.id, k.title, k.arabicTitle, k.author, k.track, k.pages,
        k.access, k.isPublic ? 1 : 0, k.programId || '',
        `/api/kitabs/${k.id}/download`,
        k.excerptAr || '', k.excerptId || ''
      );
    }

    // 4. All 18 Programs
    const insProg = db.prepare(`
      INSERT OR REPLACE INTO programs
      (id, slug, title, arabic_title, cover_image, flyer_no, flyer_layout, edition_tag, motif,
       schedule, author, curriculum_track, track_label, type, format_detail, status, status_key,
       price, original_price, sessions_count, quota_filled, quota_total, featured, zoom_link,
       wa_group_link, lesson_id, kitab_pdf_id, synopsis)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of PROGRAMS) {
      insProg.run(
        p.id, p.slug, p.title, p.arabicTitle || '', p.coverImage || '',
        p.flyerNo || '01', p.flyerLayout || 'editorial-split', p.editionTag || '', p.motif || 'octagram',
        p.schedule || '', p.author, p.track, p.trackLabel, p.format, p.formatDetail || '',
        p.status, p.statusKey, p.price, p.originalPrice || null, p.sessions || 6,
        p.id === 'prg_risalah_jamiah' ? 142 : 48, 200, p.featured ? 1 : 0,
        ACADEMY_META.featuredEvent.zoomUrl, ACADEMY_META.community.whatsapp,
        p.lessonId || 'lsn_risalah_jamiah_01', p.pdfId || '', p.synopsis || ''
      );
    }

    // 5. Lessons, Sync Segments, and Mind Maps (PRD 6.1)
    const insLesson = db.prepare(`
      INSERT OR REPLACE INTO lessons
      (id, program_id, program_slug, sequence_no, title, teacher, youtube_id, youtube_url,
       source_title, source_channel, video_hls_url, duration_sec, kitab_pdf_id, kitab_title,
       kitab_author, total_pages, sync_status)
      VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')
    `);
    const insSync = db.prepare(`
      INSERT OR REPLACE INTO lesson_pdf_syncs
      (id, lesson_id, segment_id, sequence_no, chapter, start_sec, end_sec, pdf_page,
       highlight_coords_json, arabic_text, translation_id, mufradat_json,
       ai_confidence_score, verified_by_admin, turath_query)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insMap = db.prepare(`
      INSERT OR REPLACE INTO lesson_mindmaps
      (id, lesson_id, structure_json, default_style, default_palette, is_reviewed_by_admin)
      VALUES (?, ?, ?, ?, ?, 1)
    `);

    for (const lsn of Object.values(LESSON_PAYLOADS)) {
      const matchedProg = PROGRAMS.find(p => p.slug === lsn.program_slug);
      insLesson.run(
        lsn.lesson_id, matchedProg?.id || '', lsn.program_slug, lsn.title, lsn.teacher,
        lsn.video?.youtube_id || '', lsn.video?.youtube_url || '',
        lsn.video?.source_title || '', lsn.video?.source_channel || '',
        lsn.video?.hls_url || '', lsn.video?.duration_sec || 1800,
        lsn.pdf?.kitab_id || '', lsn.pdf?.kitab_title || '', lsn.pdf?.author || '',
        lsn.pdf?.total_pages || 6
      );
      lsn.sync_segments.forEach((seg, idx) => {
        insSync.run(
          `${lsn.lesson_id}_${seg.segment_id}`,
          lsn.lesson_id, seg.segment_id, idx + 1, seg.chapter,
          seg.start_sec, seg.end_sec, seg.pdf_page,
          JSON.stringify(seg.highlight_bbox || { x: 0.12, y: 0.18, w: 0.76, h: 0.16 }),
          seg.arabic_text, seg.translation_id, JSON.stringify(seg.mufradat || []),
          seg.ai_confidence ?? 0.92, seg.verified_by_admin ? 1 : 0, seg.turath_query || ''
        );
      });
      insMap.run(
        `map_${lsn.lesson_id}`, lsn.lesson_id,
        JSON.stringify(lsn.mindmap.root),
        lsn.mindmap.default_style || 'tasyjir_classic',
        lsn.mindmap.default_palette || 'obsidian_gold'
      );
    }

    // 6. Demo Primary Santri & Admin Users + Cohort Seed Students (for real SQL Cohort & Funnel KPIs!)
    const insUser = db.prepare(`
      INSERT OR IGNORE INTO users (id, name, email, password_hash, whatsapp, role, utm_source, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const santriHash = hashPassword('Santri123!');
    const adminHash = hashPassword('Admin123!');
    insUser.run('usr_santri_01', 'Ahmad Fauzan', 'santri@akademitm.id', santriHash, '0812-0000-1446', 'santri', 'whatsapp', '2026-10-05 09:00:00');
    insUser.run('usr_admin_01', 'Admin Akademi', 'admin@akademitm.id', adminHash, '0812-0000-1445', 'admin', 'whatsapp', '2026-10-01 08:00:00');

    // Realistic cohort learners across Okt, Nov, Des 2026 (powers live SQL Ta'sis -> Tatwir query!)
    const cohortSpecs = [
      { month: '2026-10', count: 16, upgradeCount: 5, channel: 'whatsapp' },
      { month: '2026-11', count: 20, upgradeCount: 7, channel: 'instagram' },
      { month: '2026-12', count: 24, upgradeCount: 9, channel: 'whatsapp' }
    ];
    const insOrder = db.prepare(`
      INSERT OR IGNORE INTO orders
      (id, invoice_no, user_id, program_id, program_title, base_amount, discount_code, discount_amount,
       amount, payment_method, payment_status, utm_source, paid_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'paid', ?, ?, ?)
    `);
    const insEnroll = db.prepare(`
      INSERT OR IGNORE INTO enrollments
      (id, user_id, program_id, order_id, payment_status, progress_pct, certificate_no, paid_at)
      VALUES (?, ?, ?, ?, 'paid', ?, ?, ?)
    `);

    // Primary demo santri initial enrollments & orders
    insOrder.run('ord_0142', 'INV-ATM-2026-0142', 'usr_santri_01', 'prg_risalah_jamiah', "Kelas Khataman Kitab Risalah Jami'ah", 75000, '', 0, 75000, 'QRIS', 'whatsapp', '2026-12-10 10:15:00', '2026-12-10 10:14:00');
    insOrder.run('ord_0098', 'INV-ATM-2026-0098', 'usr_santri_01', 'prg_sullam_taufiq', 'Sullam Taufiq', 59000, '', 0, 59000, 'Virtual Account', 'whatsapp', '2026-12-02 14:20:00', '2026-12-02 14:18:00');
    insEnroll.run('enr_s_01', 'usr_santri_01', 'prg_risalah_jamiah', 'ord_0142', 45, '', '2026-12-10 10:15:00');
    insEnroll.run('enr_s_02', 'usr_santri_01', 'prg_sullam_taufiq', 'ord_0098', 100, 'ATM-SYH-2026-084', '2026-12-02 14:20:00');
    insEnroll.run('enr_s_03', 'usr_santri_01', 'prg_al_hikam', 'ord_0098', 35, '', '2026-12-05 11:00:00');
    insEnroll.run('enr_s_04', 'usr_santri_01', 'prg_seni_tadabur', 'ord_0098', 100, 'ATM-SYH-2026-091', '2026-12-06 09:30:00');

    // Cohort students
    const channels = ['whatsapp', 'whatsapp', 'whatsapp', 'instagram', 'telegram'];
    let seq = 1;
    for (const c of cohortSpecs) {
      for (let i = 0; i < c.count; i++) {
        const uidStr = `usr_coh_${c.month.replace('-', '')}_${i + 1}`;
        const utm = channels[seq % channels.length];
        const dt = `${c.month}-${String((i % 25) + 1).padStart(2, '0')} 12:00:00`;
        insUser.run(uidStr, `Santri Angkatan ${seq}`, `santri${seq}@akademitm.example`, santriHash, `0812-1000-${String(seq).padStart(4, '0')}`, 'santri', utm, dt);

        const isBundle = i % 4 === 0;
        const tasisProg = isBundle ? 'prg_bundle_tasis' : 'prg_sullam_taufiq';
        const tasisTitle = isBundle ? "Paket Bundling Lengkap 8 Kitab Ta'sis" : 'Sullam Taufiq';
        const tasisPrice = isBundle ? 299000 : 59000;
        const oid = `ord_coh_${seq}`;
        insOrder.run(oid, `INV-ATM-COH-${String(seq).padStart(4, '0')}`, uidStr, tasisProg, tasisTitle, tasisPrice, '', 0, tasisPrice, i % 2 === 0 ? 'QRIS' : 'Virtual Account', utm, dt, dt);
        insEnroll.run(`enr_t_${seq}`, uidStr, tasisProg, oid, 85, '', dt);

        if (i < c.upgradeCount) {
          const oid2 = `ord_up_${seq}`;
          insOrder.run(oid2, `INV-ATM-UP-${String(seq).padStart(4, '0')}`, uidStr, 'prg_al_hikam', 'Al-Hikam', 89000, '', 0, 89000, 'QRIS', utm, dt, dt);
          insEnroll.run(`enr_u_${seq}`, uidStr, 'prg_al_hikam', oid2, 50, '', dt);
        }
        seq++;
      }
    }

    // 7. Initial Santri Bookmarks, Saved Ibarat, Downloaded Maps, Playback State
    db.prepare(`
      INSERT OR IGNORE INTO user_bookmarks (id, user_id, lesson_id, pdf_page, label, timestamp_sec)
      VALUES ('bm_01', 'usr_santri_01', 'lsn_risalah_jamiah_01', 3, ?, 821)
    `).run("Risalah Jami'ah — Hal. 3 (Rukun Islam)");

    db.prepare(`
      INSERT OR IGNORE INTO user_saved_ibarat
      (id, user_id, book_id, book_title, author, volume, page, arabic, translation_id)
      VALUES ('sib_01', 'usr_santri_01', 11264, 'Fathul Qarib Al-Mujib', 'Imam Ibnu Qasim Al-Ghazi', 1, 18, ?, ?)
    `).run(
      'فُرُوضُ الْوُضُوءِ سِتَّةُ أَشْيَاءَ: أَحَدُهَا النِّيَّةُ، وَحَقِيقَتُهَا شَرْعًا قَصْدُ الشَّيْءِ مُقْتَرِنًا بِفِعْلِهِ.',
      'Fardhu wudhu ada enam perkara: pertama adalah niat, yakni menyengaja sesuatu bersamaan dengan permulaan perbuatannya.'
    );

    db.prepare(`
      INSERT OR IGNORE INTO user_downloaded_maps (id, user_id, lesson_id, title, style, palette, format)
      VALUES ('dmap_01', 'usr_santri_01', 'lsn_risalah_jamiah_01', ?, 'tasyjir_classic', 'obsidian_gold', 'PNG 2x')
    `).run("Pokok Agama (Risalah Jami'ah)");

    db.prepare(`
      INSERT OR IGNORE INTO user_playback_state (user_id, lesson_id, position_sec)
      VALUES ('usr_santri_01', 'lsn_risalah_jamiah_01', 0)
    `).run();

    // 8. Realistic Learning Telemetry Events (Powers LIVE SQL Friction Score Heatmap!)
    const insEv = db.prepare(`
      INSERT OR IGNORE INTO user_learning_events (id, user_id, lesson_id, event_type, video_timestamp, metadata_json)
      VALUES (?, 'usr_santri_01', 'lsn_risalah_jamiah_01', ?, ?, ?)
    `);
    const frictionSeed = [
      { ts: 1741, seg: 'seg_005', rewind: 24, translate: 18, turath: 14 }, // Syarat Sah Shalat (Hal. 5)
      { ts: 1281, seg: 'seg_004', rewind: 16, translate: 14, turath: 10 }, // Fardhu Wudhu (Hal. 4)
      { ts: 2161, seg: 'seg_006', rewind: 12, translate: 15, turath: 7 },  // Hakikat Ihsan (Hal. 6)
      { ts: 821,  seg: 'seg_003', rewind: 9,  translate: 8,  turath: 5 }   // Rukun Islam (Hal. 3)
    ];
    let evId = 1;
    for (const f of frictionSeed) {
      const meta = JSON.stringify({ segment_id: f.seg });
      for (let i = 0; i < f.rewind; i++) insEv.run(`ev_r_${evId++}`, 'rewind', f.ts, meta);
      for (let i = 0; i < f.translate; i++) insEv.run(`ev_t_${evId++}`, 'translate', f.ts, meta);
      for (let i = 0; i < f.turath; i++) insEv.run(`ev_i_${evId++}`, 'turath', f.ts, meta);
    }

    // Seed initial Ibarat search logs
    const insLog = db.prepare(`
      INSERT OR IGNORE INTO ibarat_search_logs (id, user_id, query_text, normalized_query, category, turath_book_id, result_count, source)
      VALUES (?, 'usr_santri_01', ?, ?, ?, ?, 3, 'local')
    `);
    insLog.run('ilog_1', 'niat wudhu', 'فروض الوضوء النيه', 'Fikih', 11264);
    insLog.run('ilog_2', 'syarat shalat', 'شروط الصلاه', 'Fikih', 11264);
    insLog.run('ilog_3', 'al-umuru bi maqasidiha', 'الامور بمقاصدها', 'Ushul Fikih', 21610);

    db.exec('COMMIT');
    return { seeded: true, programs: PROGRAMS.length };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

// Run directly when executed via `npm run seed`
const isMain = process.argv[1] && process.argv[1].endsWith('seed.mjs');
if (isMain) {
  const res = seedDatabase(process.argv.includes('--force'));
  console.log('Seed result:', res);
}
