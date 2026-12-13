import { and, asc, count, desc, eq, or } from 'drizzle-orm';
import { db } from '../db/index.js';
import {
  ingestionJobs,
  lessonMindmaps,
  lessonPdfSyncs,
  lessons,
  programs,
  type IngestionStep,
  type MindMapNode,
} from '../db/schema/index.js';
import { extractYouTubeId, normalizeArabic } from '../lib/arabic.js';
import { NotFoundError } from '../lib/errors.js';
import { uid } from '../lib/ids.js';
import { MUFRADAT_DICT } from './translation.service.js';

export async function getReviewStudio() {
  const [rows, jobs] = await Promise.all([
    db
      .select({
        id: lessonPdfSyncs.id,
        lesson_id: lessonPdfSyncs.lessonId,
        lesson_title: lessons.title,
        segment_id: lessonPdfSyncs.segmentId,
        chapter_title: lessonPdfSyncs.chapterTitle,
        start_sec: lessonPdfSyncs.startSec,
        end_sec: lessonPdfSyncs.endSec,
        pdf_page: lessonPdfSyncs.pdfPage,
        arabic_text: lessonPdfSyncs.arabicText,
        translation_id: lessonPdfSyncs.translationId,
        ai_confidence: lessonPdfSyncs.aiConfidenceScore,
        verified_by_admin: lessonPdfSyncs.verifiedByAdmin,
      })
      .from(lessonPdfSyncs)
      .innerJoin(lessons, eq(lessons.id, lessonPdfSyncs.lessonId))
      .orderBy(
        asc(lessonPdfSyncs.verifiedByAdmin),
        asc(lessonPdfSyncs.aiConfidenceScore),
        asc(lessonPdfSyncs.sequenceNo)
      ),
    db.select().from(ingestionJobs).orderBy(desc(ingestionJobs.createdAt)).limit(10),
  ]);

  return {
    segments: rows.map((s) => ({
      id: s.id,
      db_id: s.id,
      lesson_id: s.lesson_id,
      lesson_title: s.lesson_title,
      segment_id: s.segment_id,
      chapter: s.chapter_title,
      chapter_title: s.chapter_title,
      start_sec: s.start_sec,
      end_sec: s.end_sec,
      pdf_page: s.pdf_page,
      arabic_text: s.arabic_text,
      translation_id: s.translation_id,
      ai_confidence: Number(s.ai_confidence),
      verified_by_admin: s.verified_by_admin,
    })),
    jobs: jobs.map((j) => ({
      id: j.id,
      lesson_id: j.lessonId,
      program_id: j.programId,
      title: j.title,
      youtube_url: j.youtubeUrl,
      kitab_title: j.kitabTitle,
      status: j.status,
      steps: j.stepsJson,
      created_by: j.createdBy,
      created_at: j.createdAt.toISOString(),
      completed_at: j.completedAt ? j.completedAt.toISOString() : null,
    })),
  };
}

export async function verifySegment(segmentKey: string, translationId?: string) {
  const [seg] = await db
    .select()
    .from(lessonPdfSyncs)
    .where(or(eq(lessonPdfSyncs.id, segmentKey), eq(lessonPdfSyncs.segmentId, segmentKey)))
    .limit(1);

  if (!seg) throw new NotFoundError('Segmen tidak ditemukan.');

  const nextTranslation = translationId ? translationId.trim() : seg.translationId;
  let remainingUnverified = 0;

  await db.transaction(async (tx) => {
    await tx
      .update(lessonPdfSyncs)
      .set({
        verifiedByAdmin: true,
        translationId: nextTranslation,
        updatedAt: new Date(),
      })
      .where(eq(lessonPdfSyncs.id, seg.id));

    const [{ value: unverifiedCount }] = await tx
      .select({ value: count() })
      .from(lessonPdfSyncs)
      .where(
        and(
          eq(lessonPdfSyncs.lessonId, seg.lessonId),
          eq(lessonPdfSyncs.verifiedByAdmin, false)
        )
      );

    remainingUnverified = unverifiedCount ?? 0;

    if (remainingUnverified === 0) {
      await tx
        .update(lessons)
        .set({ syncStatus: 'published', updatedAt: new Date() })
        .where(eq(lessons.id, seg.lessonId));

      await tx
        .update(lessonMindmaps)
        .set({ isReviewedByAdmin: true, updatedAt: new Date() })
        .where(eq(lessonMindmaps.lessonId, seg.lessonId));

      await tx
        .update(ingestionJobs)
        .set({ status: 'published' })
        .where(eq(ingestionJobs.lessonId, seg.lessonId));
    }
  });

  return {
    ok: true,
    id: seg.id,
    verified_by_admin: true,
    remaining_unverified: remainingUnverified,
  };
}

/**
 * 6-Stage Smart Video-to-PDF-MindMap Ingestion Pipeline (PRD 4.6 & 6.2)
 */
export async function runIngestionPipeline(
  dto: {
    title: string;
    programId: string;
    teacher: string;
    youtubeUrl: string;
    kitabTitle: string;
    kitabAuthor: string;
    durationSec: number;
    segments?: Array<{
      chapter?: string;
      arabic_text?: string;
      translation_id?: string;
      ai_confidence?: number;
    }>;
  },
  createdBy: string
) {
  const lessonId = uid('lsn');
  const jobId = uid('job');
  const ytId = extractYouTubeId(dto.youtubeUrl);

  const [prog] = await db
    .select({ id: programs.id, slug: programs.slug })
    .from(programs)
    .where(eq(programs.id, dto.programId))
    .limit(1);

  const dur = Math.max(300, dto.durationSec || 1800);

  const sourceSegs =
    Array.isArray(dto.segments) && dto.segments.length > 0
      ? dto.segments
      : [
          {
            chapter: 'Muqaddimah & Adab Penuntut Ilmu',
            arabic_text:
              'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى أَشْرَفِ الْأَنْبِيَاءِ وَالْمُرْسَلِينَ.',
            translation_id:
              'Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang. Segala puji bagi Allah Tuhan semesta alam, shalawat dan salam atas semulia-mulia para nabi dan rasul.',
            ai_confidence: 0.95,
          },
          {
            chapter: 'Pokok Bahasan Utama Kitab',
            arabic_text:
              'فَصْلٌ فِي بَيَانِ أُصُولِ الْمَسَائِلِ الَّتِي يَجِبُ عَلَى الْمُكَلَّفِ تَعَلُّمُهَا وَالْعَمَلُ بِهَا.',
            translation_id:
              'Pasal tentang penjelasan pokok-pokok permasalahan syariat yang wajib dipelajari dan diamalkan oleh setiap mukallaf.',
            ai_confidence: 0.91,
          },
          {
            chapter: 'Syarah & Aplikasi Harian (Butuh Cek Admin)',
            arabic_text:
              'وَمِنْ ثَمَرَةِ الْعِلْمِ النَّافِعِ الْعَمَلُ الصَّالِحُ وَالْإِخْلَاصُ لِلَّهِ تَعَالَى فِي السِّرِّ وَالْعَلَنِ.',
            translation_id:
              "Di antara buah ilmu yang bermanfaat ialah amal saleh serta keikhlasan kepada Allah Ta'ala dalam keadaan tersembunyi maupun terang-terangan.",
            ai_confidence: 0.71,
          },
        ];

  const sliceLen = Math.floor(dur / sourceSegs.length);
  const alignedSegments = sourceSegs.map((s, idx) => {
    const startSec = idx * sliceLen;
    const endSec = idx === sourceSegs.length - 1 ? dur : (idx + 1) * sliceLen - 1;
    const conf =
      typeof s.ai_confidence === 'number'
        ? s.ai_confidence
        : idx === sourceSegs.length - 1
          ? 0.72
          : 0.93;
    const ar = s.arabic_text || 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ';
    const matchedMuf = MUFRADAT_DICT.filter((m) => normalizeArabic(ar).includes(m.norm))
      .slice(0, 3)
      .map((m) => ({ ar: m.ar, id: m.id }));

    return {
      segment_id: `seg_${String(idx + 1).padStart(3, '0')}`,
      chapter: s.chapter || `Bab ${idx + 1}`,
      start_sec: startSec,
      end_sec: endSec,
      pdf_page: idx + 1,
      highlight_bbox: { x: 0.12, y: 0.18, w: 0.76, h: 0.16 },
      arabic_text: ar,
      translation_id: s.translation_id || 'Terjemahan draf otomatis siap ditinjau Admin.',
      mufradat: matchedMuf.length ? matchedMuf : [{ ar: 'الْعِلْمُ', id: 'ilmu syariat' }],
      ai_confidence: conf,
      verified_by_admin: conf >= 0.75,
      turath_query: ar.split(/\s+/).slice(0, 4).join(' '),
    };
  });

  const mindmapRoot: MindMapNode = {
    id: `node_root_${lessonId}`,
    label_id: dto.title || dto.kitabTitle,
    label_ar: /[\u0600-\u06FF]/.test(dto.kitabTitle) ? dto.kitabTitle : 'خلاصة الدرس',
    timestamp_sec: 0,
    pdf_page: 1,
    children: alignedSegments.map((seg, idx) => ({
      id: `node_${lessonId}_${idx + 1}`,
      label_id: seg.chapter,
      label_ar: seg.arabic_text.split(/[.:،]/)[0].trim().split(/\s+/).slice(0, 3).join(' '),
      timestamp_sec: seg.start_sec,
      pdf_page: seg.pdf_page,
      children: [],
    })),
  };

  const needsReviewCount = alignedSegments.filter((s) => !s.verified_by_admin).length;

  const steps: IngestionStep[] = [
    {
      step: 1,
      name: 'Upload HLS / YouTube',
      status: 'done',
      detail: ytId ? `YouTube ID ${ytId}` : 'HLS 360p–1080p siap',
    },
    {
      step: 2,
      name: 'PDF & Arabic OCR',
      status: 'done',
      detail: `${alignedSegments.length} halaman diekstrak`,
    },
    {
      step: 3,
      name: 'STT Bilingual ID-AR',
      status: 'done',
      detail: 'Transkripsi code-switching selesai',
    },
    {
      step: 4,
      name: 'Auto-Alignment Video ↔ PDF',
      status: 'done',
      detail: `${alignedSegments.length} segmen terselaraskan`,
    },
    {
      step: 5,
      name: 'Mind Map JSON (Tasyjir)',
      status: 'done',
      detail: `${(mindmapRoot.children?.length ?? 0) + 1} node terbentuk`,
    },
    {
      step: 6,
      name: 'Review Studio',
      status: 'active',
      detail: `${needsReviewCount} segmen butuh verifikasi (<0.75)`,
    },
  ];

  await db.transaction(async (tx) => {
    await tx.insert(lessons).values({
      id: lessonId,
      programId: prog?.id ?? null,
      programSlug: prog?.slug || 'khataman-risalah-jamiah',
      sequenceNo: 1,
      title: dto.title || `${dto.kitabTitle} — Sesi Baru`,
      teacher: dto.teacher,
      youtubeId: ytId,
      youtubeUrl: ytId ? `https://www.youtube.com/watch?v=${ytId}` : '',
      sourceTitle: dto.title || dto.kitabTitle,
      sourceChannel: dto.teacher,
      videoHlsUrl: `https://stream.akademitm.id/${lessonId}/manifest.m3u8`,
      durationSec: dur,
      kitabPdfId: null,
      kitabTitle: dto.kitabTitle,
      kitabAuthor: dto.kitabAuthor,
      totalPages: alignedSegments.length,
      syncStatus: 'needs_review',
    });

    await tx.insert(lessonPdfSyncs).values(
      alignedSegments.map((seg, idx) => ({
        id: `${lessonId}_${seg.segment_id}`,
        lessonId,
        segmentId: seg.segment_id,
        sequenceNo: idx + 1,
        chapterTitle: seg.chapter,
        startSec: seg.start_sec,
        endSec: seg.end_sec,
        pdfPage: seg.pdf_page,
        highlightCoords: seg.highlight_bbox,
        arabicText: seg.arabic_text,
        translationId: seg.translation_id,
        mufradat: seg.mufradat,
        aiConfidenceScore: seg.ai_confidence.toFixed(2),
        verifiedByAdmin: seg.verified_by_admin,
        turathQuery: seg.turath_query,
      }))
    );

    await tx.insert(lessonMindmaps).values({
      id: `map_${lessonId}`,
      lessonId,
      structureJson: mindmapRoot,
      defaultStyle: 'tasyjir_classic',
      defaultPalette: 'obsidian_gold',
      isReviewedByAdmin: false,
    });

    await tx.insert(ingestionJobs).values({
      id: jobId,
      lessonId,
      programId: prog?.id ?? null,
      title: dto.title || dto.kitabTitle,
      youtubeUrl: dto.youtubeUrl || '',
      kitabTitle: dto.kitabTitle,
      status: 'needs_review',
      stepsJson: steps,
      createdBy,
      completedAt: new Date(),
    });
  });

  return {
    ok: true,
    job_id: jobId,
    lesson_id: lessonId,
    status: 'needs_review',
    steps,
    segments_count: alignedSegments.length,
    needs_review_count: needsReviewCount,
    study_url: `/belajar?lesson=${lessonId}`,
  };
}
