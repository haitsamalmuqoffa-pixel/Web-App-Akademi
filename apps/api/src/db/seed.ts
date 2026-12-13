import '../env.js';
import { count, sql } from 'drizzle-orm';
import { hashPassword } from 'better-auth/crypto';
import {
  EXTERNAL_CHECKOUT_LINKS,
  ACADEMY_META,
  PROGRAMS,
  KITAB_PDFS,
  LESSON_PAYLOADS,
} from '@akademi/shared/data';
import { db, closeDatabase } from './index.js';
import {
  users,
  accounts,
  kitabPdfs,
  programs,
  lessons,
  lessonPdfSyncs,
  lessonMindmaps,
  promoCodes,
  orders,
  enrollments,
  userPlaybackState,
  userBookmarks,
  userSavedIbarat,
  userDownloadedMaps,
  userLearningEvents,
  ibaratSearchLogs,
  academySettings,
  type MindMapNode,
} from './schema/index.js';

export async function seedDatabase(force = false): Promise<{ seeded: boolean; programs: number }> {
  const [{ value: existingPrograms }] = await db.select({ value: count() }).from(programs);
  if (existingPrograms > 0 && !force) {
    return { seeded: false, programs: existingPrograms };
  }

  const santriPasswordHash = await hashPassword('Santri123!');
  const adminPasswordHash = await hashPassword('Admin123!');

  await db.transaction(async (tx) => {
    // 1. Promo Codes
    await tx
      .insert(promoCodes)
      .values([
        {
          code: 'TAUFQ25',
          discountPct: 25,
          description: 'Potongan 25% spesial santri Akademi Taufiqul Mubtadiin',
          active: true,
        },
        {
          code: 'TASISBUNDLE',
          discountPct: 25,
          description: "Potongan 25% bundling Kurikulum Ta'sis",
          active: true,
        },
        {
          code: 'RAMADHAN15',
          discountPct: 15,
          description: 'Potongan 15% milad 1 Ramadhan 2025',
          active: true,
        },
      ])
      .onConflictDoUpdate({
        target: promoCodes.code,
        set: {
          discountPct: sql`excluded.discount_pct`,
          description: sql`excluded.description`,
          active: sql`excluded.active`,
        },
      });

    // 2. Academy Settings
    await tx
      .insert(academySettings)
      .values([
        { key: 'external_checkout_links', value: EXTERNAL_CHECKOUT_LINKS },
        { key: 'community_links', value: ACADEMY_META.community },
        {
          key: 'announcement',
          value: {
            active: true,
            badge: 'Angkatan Ramadhan · Live Zoom',
            text: "Pendaftaran Kelas Khataman Kitab Risalah Jami'ah dibuka — 1–10 Ramadhan (9–19 Februari 2027), Setiap Hari 15.40–17.00 WIB (10 Sesi) bersama Ust. Muhammad Setyo Nugroho, Lc., M.H.",
          },
        },
      ])
      .onConflictDoUpdate({
        target: academySettings.key,
        set: { value: sql`excluded.value`, updatedAt: new Date() },
      });

    // 3. Kitab PDFs (8 Kitab)
    for (const k of KITAB_PDFS) {
      await tx
        .insert(kitabPdfs)
        .values({
          id: k.id,
          title: k.title,
          arabicTitle: k.arabicTitle,
          author: k.author,
          track: k.track,
          totalPages: k.pages,
          accessLabel: k.access,
          isPublic: Boolean(k.isPublic),
          programId: k.programId || '',
          fileUrl: `/api/kitabs/${k.id}/download`,
          ocrStatus: 'completed',
          excerptAr: k.excerptAr || '',
          excerptId: k.excerptId || '',
        })
        .onConflictDoUpdate({
          target: kitabPdfs.id,
          set: {
            title: sql`excluded.title`,
            arabicTitle: sql`excluded.arabic_title`,
            author: sql`excluded.author`,
            totalPages: sql`excluded.total_pages`,
            accessLabel: sql`excluded.access_label`,
            isPublic: sql`excluded.is_public`,
            excerptAr: sql`excluded.excerpt_ar`,
            excerptId: sql`excluded.excerpt_id`,
            updatedAt: new Date(),
          },
        });
    }

    const kitabIdSet = new Set(KITAB_PDFS.map((k) => k.id));

    // 4. All 18 Programs
    for (const p of PROGRAMS) {
      const validKitabId = p.pdfId && kitabIdSet.has(p.pdfId) ? p.pdfId : null;
      await tx
        .insert(programs)
        .values({
          id: p.id,
          slug: p.slug,
          title: p.title,
          arabicTitle: p.arabicTitle || '',
          coverImage: p.coverImage || '',
          flyerNo: p.flyerNo || '01',
          flyerLayout: p.flyerLayout || 'editorial-split',
          editionTag: p.editionTag || '',
          motif: p.motif || 'octagram',
          schedule: p.schedule || '',
          author: p.author,
          curriculumTrack: p.track,
          trackLabel: p.trackLabel,
          type: p.format,
          formatDetail: p.formatDetail || '',
          status: p.status,
          statusKey: p.statusKey,
          price: p.price,
          originalPrice: p.originalPrice ?? null,
          sessionsCount: p.sessions || 6,
          quotaFilled: p.id === 'prg_risalah_jamiah' ? 142 : 48,
          quotaTotal: 200,
          featured: Boolean(p.featured),
          zoomLink: ACADEMY_META.featuredEvent.zoomUrl,
          waGroupLink: ACADEMY_META.community.whatsapp,
          lessonId: p.lessonId || 'lsn_risalah_jamiah_01',
          kitabPdfId: validKitabId,
          synopsis: p.synopsis || '',
        })
        .onConflictDoUpdate({
          target: programs.id,
          set: {
            title: sql`excluded.title`,
            schedule: sql`excluded.schedule`,
            formatDetail: sql`excluded.format_detail`,
            sessionsCount: sql`excluded.sessions_count`,
            price: sql`excluded.price`,
            originalPrice: sql`excluded.original_price`,
            synopsis: sql`excluded.synopsis`,
            updatedAt: new Date(),
          },
        });
    }

    // 5. Lessons, Sync Segments & Mind Maps (PRD 6.1)
    for (const lsn of Object.values(LESSON_PAYLOADS)) {
      const matchedProg = PROGRAMS.find((p) => p.slug === lsn.program_slug);
      const validKitabId =
        lsn.pdf?.kitab_id && kitabIdSet.has(lsn.pdf.kitab_id) ? lsn.pdf.kitab_id : null;

      await tx
        .insert(lessons)
        .values({
          id: lsn.lesson_id,
          programId: matchedProg?.id ?? null,
          programSlug: lsn.program_slug,
          sequenceNo: 1,
          title: lsn.title,
          teacher: lsn.teacher,
          youtubeId: lsn.video?.youtube_id || '',
          youtubeUrl: lsn.video?.youtube_url || '',
          sourceTitle: lsn.video?.source_title || '',
          sourceChannel: lsn.video?.source_channel || '',
          videoHlsUrl: lsn.video?.hls_url || '',
          durationSec: lsn.video?.duration_sec || 1800,
          kitabPdfId: validKitabId,
          kitabTitle: lsn.pdf?.kitab_title || lsn.title,
          kitabAuthor: lsn.pdf?.author || lsn.teacher,
          totalPages: lsn.pdf?.total_pages || 6,
          syncStatus: 'published',
        })
        .onConflictDoUpdate({
          target: lessons.id,
          set: {
            title: sql`excluded.title`,
            teacher: sql`excluded.teacher`,
            durationSec: sql`excluded.duration_sec`,
            updatedAt: new Date(),
          },
        });

      for (let idx = 0; idx < lsn.sync_segments.length; idx++) {
        const seg = lsn.sync_segments[idx];
        await tx
          .insert(lessonPdfSyncs)
          .values({
            id: `${lsn.lesson_id}_${seg.segment_id}`,
            lessonId: lsn.lesson_id,
            segmentId: seg.segment_id,
            sequenceNo: idx + 1,
            chapterTitle: seg.chapter,
            startSec: seg.start_sec,
            endSec: seg.end_sec,
            pdfPage: seg.pdf_page,
            highlightCoords: seg.highlight_bbox || { x: 0.12, y: 0.18, w: 0.76, h: 0.16 },
            arabicText: seg.arabic_text,
            translationId: seg.translation_id,
            mufradat: seg.mufradat || [],
            aiConfidenceScore: String(seg.ai_confidence ?? 0.92),
            verifiedByAdmin: Boolean(seg.verified_by_admin),
            turathQuery: seg.turath_query || '',
          })
          .onConflictDoNothing();
      }

      await tx
        .insert(lessonMindmaps)
        .values({
          id: `map_${lsn.lesson_id}`,
          lessonId: lsn.lesson_id,
          structureJson: lsn.mindmap.root as unknown as MindMapNode,
          defaultStyle: lsn.mindmap.default_style || 'tasyjir_classic',
          defaultPalette: lsn.mindmap.default_palette || 'obsidian_gold',
          isReviewedByAdmin: true,
        })
        .onConflictDoNothing();
    }

    // 6. Demo Santri & Admin Users + Better Auth Credential Accounts
    const seedUsers = [
      {
        id: 'usr_santri_01',
        name: 'Ahmad Fauzan',
        email: 'santri@akademitm.id',
        whatsapp: '0812-0000-1446',
        role: 'santri' as const,
        utmSource: 'whatsapp',
        passwordHash: santriPasswordHash,
        createdAt: new Date('2026-10-05T09:00:00Z'),
      },
      {
        id: 'usr_admin_01',
        name: 'Admin Akademi',
        email: 'admin@akademitm.id',
        whatsapp: '0812-0000-1445',
        role: 'admin' as const,
        utmSource: 'whatsapp',
        passwordHash: adminPasswordHash,
        createdAt: new Date('2026-10-01T08:00:00Z'),
      },
    ];

    for (const u of seedUsers) {
      await tx
        .insert(users)
        .values({
          id: u.id,
          name: u.name,
          email: u.email,
          emailVerified: true,
          whatsapp: u.whatsapp,
          role: u.role,
          utmSource: u.utmSource,
          createdAt: u.createdAt,
          updatedAt: u.createdAt,
        })
        .onConflictDoNothing();

      await tx
        .insert(accounts)
        .values({
          id: `acc_${u.id}`,
          accountId: u.id,
          providerId: 'credential',
          userId: u.id,
          password: u.passwordHash,
          createdAt: u.createdAt,
          updatedAt: u.createdAt,
        })
        .onConflictDoNothing();
    }

    // Primary demo santri orders & enrollments
    await tx
      .insert(orders)
      .values([
        {
          id: 'ord_0142',
          invoiceNo: 'INV-ATM-2026-0142',
          userId: 'usr_santri_01',
          programId: 'prg_risalah_jamiah',
          programTitle: "Kelas Khataman Kitab Risalah Jami'ah",
          baseAmount: 75000,
          addonPrint: false,
          addonAmount: 0,
          discountCode: null,
          discountAmount: 0,
          amount: 75000,
          paymentMethod: 'QRIS',
          paymentStatus: 'paid',
          utmSource: 'whatsapp',
          paidAt: new Date('2026-12-10T10:15:00Z'),
          createdAt: new Date('2026-12-10T10:14:00Z'),
        },
        {
          id: 'ord_0098',
          invoiceNo: 'INV-ATM-2026-0098',
          userId: 'usr_santri_01',
          programId: 'prg_sullam_taufiq',
          programTitle: 'Sullam Taufiq',
          baseAmount: 59000,
          addonPrint: false,
          addonAmount: 0,
          discountCode: null,
          discountAmount: 0,
          amount: 59000,
          paymentMethod: 'Virtual Account',
          paymentStatus: 'paid',
          utmSource: 'whatsapp',
          paidAt: new Date('2026-12-02T14:20:00Z'),
          createdAt: new Date('2026-12-02T14:18:00Z'),
        },
      ])
      .onConflictDoNothing();

    await tx
      .insert(enrollments)
      .values([
        {
          id: 'enr_s_01',
          userId: 'usr_santri_01',
          programId: 'prg_risalah_jamiah',
          orderId: 'ord_0142',
          paymentStatus: 'paid',
          progressPct: 45,
          certificateNo: null,
          paidAt: new Date('2026-12-10T10:15:00Z'),
        },
        {
          id: 'enr_s_02',
          userId: 'usr_santri_01',
          programId: 'prg_sullam_taufiq',
          orderId: 'ord_0098',
          paymentStatus: 'paid',
          progressPct: 100,
          certificateNo: 'ATM-SYH-2026-084',
          paidAt: new Date('2026-12-02T14:20:00Z'),
        },
        {
          id: 'enr_s_03',
          userId: 'usr_santri_01',
          programId: 'prg_al_hikam',
          orderId: 'ord_0098',
          paymentStatus: 'paid',
          progressPct: 35,
          certificateNo: null,
          paidAt: new Date('2026-12-05T11:00:00Z'),
        },
        {
          id: 'enr_s_04',
          userId: 'usr_santri_01',
          programId: 'prg_seni_tadabur',
          orderId: 'ord_0098',
          paymentStatus: 'paid',
          progressPct: 100,
          certificateNo: 'ATM-SYH-2026-091',
          paidAt: new Date('2026-12-06T09:30:00Z'),
        },
      ])
      .onConflictDoNothing();

    // 7. Cohort Seed Learners across Oct, Nov, Dec 2026 (for live PostgreSQL CTE Analytics)
    const cohortSpecs = [
      { month: '2026-10', count: 16, upgradeCount: 5 },
      { month: '2026-11', count: 20, upgradeCount: 7 },
      { month: '2026-12', count: 24, upgradeCount: 9 },
    ];
    const channels = ['whatsapp', 'whatsapp', 'whatsapp', 'instagram', 'telegram'];
    let seq = 1;

    for (const c of cohortSpecs) {
      for (let i = 0; i < c.count; i++) {
        const uidStr = `usr_coh_${c.month.replace('-', '')}_${i + 1}`;
        const utm = channels[seq % channels.length];
        const dt = new Date(`${c.month}-${String((i % 25) + 1).padStart(2, '0')}T12:00:00Z`);

        await tx
          .insert(users)
          .values({
            id: uidStr,
            name: `Santri Angkatan ${seq}`,
            email: `santri${seq}@akademitm.example`,
            emailVerified: true,
            whatsapp: `0812-1000-${String(seq).padStart(4, '0')}`,
            role: 'santri',
            utmSource: utm,
            createdAt: dt,
            updatedAt: dt,
          })
          .onConflictDoNothing();

        await tx
          .insert(accounts)
          .values({
            id: `acc_${uidStr}`,
            accountId: uidStr,
            providerId: 'credential',
            userId: uidStr,
            password: santriPasswordHash,
            createdAt: dt,
            updatedAt: dt,
          })
          .onConflictDoNothing();

        const isBundle = i % 4 === 0;
        const tasisProg = isBundle ? 'prg_bundle_tasis' : 'prg_sullam_taufiq';
        const tasisTitle = isBundle ? "Paket Bundling Lengkap 8 Kitab Ta'sis" : 'Sullam Taufiq';
        const tasisPrice = isBundle ? 299000 : 59000;
        const oid = `ord_coh_${seq}`;

        await tx
          .insert(orders)
          .values({
            id: oid,
            invoiceNo: `INV-ATM-COH-${String(seq).padStart(4, '0')}`,
            userId: uidStr,
            programId: tasisProg,
            programTitle: tasisTitle,
            baseAmount: tasisPrice,
            addonPrint: false,
            addonAmount: 0,
            discountCode: null,
            discountAmount: 0,
            amount: tasisPrice,
            paymentMethod: i % 2 === 0 ? 'QRIS' : 'Virtual Account',
            paymentStatus: 'paid',
            utmSource: utm,
            paidAt: dt,
            createdAt: dt,
          })
          .onConflictDoNothing();

        await tx
          .insert(enrollments)
          .values({
            id: `enr_t_${seq}`,
            userId: uidStr,
            programId: tasisProg,
            orderId: oid,
            paymentStatus: 'paid',
            progressPct: 85,
            certificateNo: null,
            paidAt: dt,
          })
          .onConflictDoNothing();

        if (i < c.upgradeCount) {
          const oid2 = `ord_up_${seq}`;
          await tx
            .insert(orders)
            .values({
              id: oid2,
              invoiceNo: `INV-ATM-UP-${String(seq).padStart(4, '0')}`,
              userId: uidStr,
              programId: 'prg_al_hikam',
              programTitle: 'Al-Hikam',
              baseAmount: 89000,
              addonPrint: false,
              addonAmount: 0,
              discountCode: null,
              discountAmount: 0,
              amount: 89000,
              paymentMethod: 'QRIS',
              paymentStatus: 'paid',
              utmSource: utm,
              paidAt: dt,
              createdAt: dt,
            })
            .onConflictDoNothing();

          await tx
            .insert(enrollments)
            .values({
              id: `enr_u_${seq}`,
              userId: uidStr,
              programId: 'prg_al_hikam',
              orderId: oid2,
              paymentStatus: 'paid',
              progressPct: 50,
              certificateNo: null,
              paidAt: dt,
            })
            .onConflictDoNothing();
        }
        seq++;
      }
    }

    // 8. Santri Bookmarks, Saved Ibarat, Downloaded Maps, Playback State
    await tx
      .insert(userBookmarks)
      .values({
        id: 'bm_01',
        userId: 'usr_santri_01',
        lessonId: 'lsn_risalah_jamiah_01',
        pdfPage: 3,
        label: "Risalah Jami'ah — Hal. 3 (Rukun Islam)",
        timestampSec: 821,
      })
      .onConflictDoNothing();

    await tx
      .insert(userSavedIbarat)
      .values({
        id: 'sib_01',
        userId: 'usr_santri_01',
        bookId: 11264,
        bookTitle: 'Fathul Qarib Al-Mujib',
        author: 'Imam Ibnu Qasim Al-Ghazi',
        volume: '1',
        page: 18,
        arabic:
          'فُرُوضُ الْوُضُوءِ سِتَّةُ أَشْيَاءَ: أَحَدُهَا النِّيَّةُ، وَحَقِيقَتُهَا شَرْعًا قَصْدُ الشَّيْءِ مُقْتَرِنًا بِفِعْلِهِ.',
        translationId:
          'Fardhu wudhu ada enam perkara: pertama adalah niat, yakni menyengaja sesuatu bersamaan dengan permulaan perbuatannya.',
      })
      .onConflictDoNothing();

    await tx
      .insert(userDownloadedMaps)
      .values({
        id: 'dmap_01',
        userId: 'usr_santri_01',
        lessonId: 'lsn_risalah_jamiah_01',
        title: "Pokok Agama (Risalah Jami'ah)",
        style: 'tasyjir_classic',
        palette: 'obsidian_gold',
        format: 'PNG 2x',
      })
      .onConflictDoNothing();

    await tx
      .insert(userPlaybackState)
      .values({
        userId: 'usr_santri_01',
        lessonId: 'lsn_risalah_jamiah_01',
        positionSec: 361,
      })
      .onConflictDoNothing();

    // 9. Realistic Learning Telemetry Events (Powers SQL Friction Score Heatmap)
    const frictionSeed = [
      { ts: 1741, seg: 'seg_005', rewind: 24, translate: 18, turath: 14 },
      { ts: 1281, seg: 'seg_004', rewind: 16, translate: 14, turath: 10 },
      { ts: 2161, seg: 'seg_006', rewind: 12, translate: 15, turath: 7 },
      { ts: 821, seg: 'seg_003', rewind: 9, translate: 8, turath: 5 },
    ];
    const eventRows: Array<typeof userLearningEvents.$inferInsert> = [];
    let evId = 1;
    for (const f of frictionSeed) {
      const meta = { segment_id: f.seg };
      for (let i = 0; i < f.rewind; i++) {
        eventRows.push({
          id: `ev_r_${evId++}`,
          userId: 'usr_santri_01',
          lessonId: 'lsn_risalah_jamiah_01',
          eventType: 'rewind',
          videoTimestamp: f.ts,
          metadata: meta,
        });
      }
      for (let i = 0; i < f.translate; i++) {
        eventRows.push({
          id: `ev_t_${evId++}`,
          userId: 'usr_santri_01',
          lessonId: 'lsn_risalah_jamiah_01',
          eventType: 'translate',
          videoTimestamp: f.ts,
          metadata: meta,
        });
      }
      for (let i = 0; i < f.turath; i++) {
        eventRows.push({
          id: `ev_i_${evId++}`,
          userId: 'usr_santri_01',
          lessonId: 'lsn_risalah_jamiah_01',
          eventType: 'turath',
          videoTimestamp: f.ts,
          metadata: meta,
        });
      }
    }
    if (eventRows.length) {
      await tx.insert(userLearningEvents).values(eventRows).onConflictDoNothing();
    }

    // 10. Initial Ibarat Search Logs
    await tx
      .insert(ibaratSearchLogs)
      .values([
        {
          id: 'ilog_1',
          userId: 'usr_santri_01',
          queryText: 'niat wudhu',
          normalizedQuery: 'فروض الوضوء النيه',
          category: 'Fikih',
          turathBookId: 11264,
          resultCount: 3,
          source: 'local',
        },
        {
          id: 'ilog_2',
          userId: 'usr_santri_01',
          queryText: 'syarat shalat',
          normalizedQuery: 'شروط الصلاه',
          category: 'Fikih',
          turathBookId: 11264,
          resultCount: 3,
          source: 'local',
        },
        {
          id: 'ilog_3',
          userId: 'usr_santri_01',
          queryText: 'al-umuru bi maqasidiha',
          normalizedQuery: 'الامور بمقاصدها',
          category: 'Ushul Fikih',
          turathBookId: 21610,
          resultCount: 3,
          source: 'local',
        },
      ])
      .onConflictDoNothing();
  });

  return { seeded: true, programs: PROGRAMS.length };
}

const isMain = process.argv[1] && (process.argv[1].endsWith('seed.ts') || process.argv[1].endsWith('seed.js'));
if (isMain) {
  seedDatabase(process.argv.includes('--force'))
    .then((res) => {
      console.log('[Seed]', res);
    })
    .catch((err) => {
      console.error('[Seed Error]', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDatabase();
    });
}
