import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import {
  enrollments,
  lessonMindmaps,
  lessonPdfSyncs,
  lessons,
  userBookmarks,
  userDownloadedMaps,
  userLearningEvents,
  userLessonNotes,
  userPlaybackState,
  type MindMapNode,
} from '../db/schema/index.js';
import { NotFoundError } from '../lib/errors.js';
import { generateCertificateNo, uid } from '../lib/ids.js';
import { getUserStateBundle } from './user.service.js';

export async function listLessons(programId?: string) {
  const query = db
    .select({
      id: lessons.id,
      program_id: lessons.programId,
      program_slug: lessons.programSlug,
      sequence_no: lessons.sequenceNo,
      title: lessons.title,
      teacher: lessons.teacher,
      youtube_id: lessons.youtubeId,
      duration_sec: lessons.durationSec,
      kitab_title: lessons.kitabTitle,
      sync_status: lessons.syncStatus,
    })
    .from(lessons);

  const rows = programId
    ? await query.where(eq(lessons.programId, programId)).orderBy(asc(lessons.sequenceNo))
    : await query.orderBy(asc(lessons.createdAt));

  return { total: rows.length, lessons: rows };
}

function flattenMindMapNodes(root: MindMapNode) {
  const children = Array.isArray(root.children) ? root.children : [];
  return children.map((ch) => ({
    id: ch.id,
    label: ch.label_id,
    label_id: ch.label_id,
    label_ar: ch.label_ar || '',
    start_sec: ch.timestamp_sec,
    timestamp_sec: ch.timestamp_sec,
    pdf_page: ch.pdf_page,
  }));
}

export async function getLessonPayload(lessonId: string, userId?: string | null) {
  const [lsn] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lsn) throw new NotFoundError('Sesi pelajaran tidak ditemukan.');

  const [syncs, [mm], playbackRow] = await Promise.all([
    db
      .select()
      .from(lessonPdfSyncs)
      .where(eq(lessonPdfSyncs.lessonId, lessonId))
      .orderBy(asc(lessonPdfSyncs.sequenceNo), asc(lessonPdfSyncs.startSec)),
    db
      .select()
      .from(lessonMindmaps)
      .where(eq(lessonMindmaps.lessonId, lessonId))
      .limit(1),
    userId
      ? db
          .select({ positionSec: userPlaybackState.positionSec })
          .from(userPlaybackState)
          .where(
            and(eq(userPlaybackState.userId, userId), eq(userPlaybackState.lessonId, lessonId))
          )
          .limit(1)
          .then((r) => r[0] ?? null)
      : Promise.resolve(null),
  ]);

  const formattedSegments = syncs.map((s) => ({
    id: s.id,
    db_id: s.id,
    segment_id: s.segmentId,
    chapter: s.chapterTitle,
    chapter_title: s.chapterTitle,
    start_sec: s.startSec,
    end_sec: s.endSec,
    pdf_page: s.pdfPage,
    highlight_bbox: s.highlightCoords,
    arabic: s.arabicText,
    arabic_text: s.arabicText,
    translation_id: s.translationId,
    mufradat: s.mufradat,
    ai_confidence: Number(s.aiConfidenceScore),
    verified_by_admin: s.verifiedByAdmin,
    turath_query: s.turathQuery,
  }));

  const rootNode: MindMapNode = mm?.structureJson ?? {
    id: 'root',
    label_id: lsn.title,
    label_ar: 'الدرس',
    timestamp_sec: 0,
    pdf_page: 1,
    children: [],
  };

  const payload = {
    lesson_id: lsn.id,
    program_id: lsn.programId || '',
    program_slug: lsn.programSlug,
    title: lsn.title,
    teacher: lsn.teacher,
    sync_status: lsn.syncStatus,
    resume_sec: playbackRow?.positionSec ?? 0,
    video: {
      youtube_id: lsn.youtubeId,
      youtube_url: lsn.youtubeUrl,
      source_title: lsn.sourceTitle || lsn.title,
      source_channel: lsn.sourceChannel || lsn.teacher,
      hls_url: lsn.videoHlsUrl,
      duration_sec: lsn.durationSec,
    },
    pdf: {
      kitab_id: lsn.kitabPdfId || '',
      kitab_title: lsn.kitabTitle,
      author: lsn.kitabAuthor,
      total_pages: lsn.totalPages,
    },
    // Unified shape: supports both `lesson.segments` (BelajarPage.jsx) & top-level `sync_segments` (PRD 6.1)
    segments: formattedSegments,
    sync_segments: formattedSegments,
    mindmap: {
      default_style: mm?.defaultStyle || 'tasyjir_classic',
      default_palette: mm?.defaultPalette || 'obsidian_gold',
      is_reviewed_by_admin: mm?.isReviewedByAdmin ?? true,
      root: rootNode,
      nodes: flattenMindMapNodes(rootNode),
    },
  };

  return {
    ...payload,
    lesson: payload,
  };
}

export async function savePlaybackProgress(
  userId: string,
  lessonId: string,
  positionSec: number
) {
  const [lsn] = await db
    .select({
      id: lessons.id,
      programId: lessons.programId,
      durationSec: lessons.durationSec,
    })
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (!lsn) throw new NotFoundError('Sesi tidak ditemukan.');

  const clampedPos = Math.max(0, Math.floor(positionSec));
  const now = new Date();

  await db
    .insert(userPlaybackState)
    .values({
      userId,
      lessonId,
      positionSec: clampedPos,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [userPlaybackState.userId, userPlaybackState.lessonId],
      set: { positionSec: clampedPos, updatedAt: now },
    });

  const pct = Math.min(100, Math.round((clampedPos / Math.max(1, lsn.durationSec)) * 100));
  if (lsn.programId) {
    await db
      .update(enrollments)
      .set({
        progressPct: sql`GREATEST(${enrollments.progressPct}, ${pct})`,
      })
      .where(and(eq(enrollments.userId, userId), eq(enrollments.programId, lsn.programId)));
  }

  return { ok: true, lesson_id: lessonId, position_sec: clampedPos, progress_pct: pct };
}

export async function completeLesson(userId: string, lessonId: string) {
  const [lsn] = await db
    .select({
      id: lessons.id,
      programId: lessons.programId,
      durationSec: lessons.durationSec,
    })
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (!lsn) throw new NotFoundError('Sesi tidak ditemukan.');

  const now = new Date();
  let issuedCert = '';

  await db.transaction(async (tx) => {
    await tx
      .insert(userPlaybackState)
      .values({
        userId,
        lessonId,
        positionSec: lsn.durationSec,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [userPlaybackState.userId, userPlaybackState.lessonId],
        set: { positionSec: lsn.durationSec, updatedAt: now },
      });

    if (lsn.programId) {
      const [enr] = await tx
        .select({ id: enrollments.id, certificateNo: enrollments.certificateNo })
        .from(enrollments)
        .where(and(eq(enrollments.userId, userId), eq(enrollments.programId, lsn.programId)))
        .limit(1);

      if (enr) {
        issuedCert = enr.certificateNo || generateCertificateNo();
        await tx
          .update(enrollments)
          .set({ progressPct: 100, certificateNo: issuedCert })
          .where(eq(enrollments.id, enr.id));
      }
    }

    await tx.insert(userLearningEvents).values({
      id: uid('ev'),
      userId,
      lessonId,
      eventType: 'complete',
      videoTimestamp: lsn.durationSec,
      metadata: {},
    });
  });

  return {
    ok: true,
    lesson_id: lessonId,
    progress_pct: 100,
    certificate_no: issuedCert,
  };
}

export async function listNotes(userId: string, lessonId?: string) {
  const rows = lessonId
    ? await db
        .select()
        .from(userLessonNotes)
        .where(and(eq(userLessonNotes.userId, userId), eq(userLessonNotes.lessonId, lessonId)))
        .orderBy(desc(userLessonNotes.createdAt))
        .limit(50)
    : await db
        .select()
        .from(userLessonNotes)
        .where(eq(userLessonNotes.userId, userId))
        .orderBy(desc(userLessonNotes.createdAt))
        .limit(50);

  const formatted = rows.map((n) => ({
    id: n.id,
    user_id: n.userId,
    lesson_id: n.lessonId,
    segment_id: n.segmentId,
    timestamp_sec: n.timestampSec,
    body: n.body,
    content: n.body,
    created_at: n.createdAt.toISOString(),
  }));

  return { total: formatted.length, notes: formatted };
}

export async function createNote(
  userId: string,
  dto: {
    lesson_id: string;
    segment_id: string;
    timestamp_sec: number;
    body?: string;
    content?: string;
  }
) {
  const text = (dto.body || dto.content || '').trim();
  const id = uid('note');

  const [created] = await db
    .insert(userLessonNotes)
    .values({
      id,
      userId,
      lessonId: dto.lesson_id,
      segmentId: dto.segment_id || '',
      timestampSec: Math.max(0, Math.floor(dto.timestamp_sec || 0)),
      body: text,
    })
    .returning();

  return {
    ok: true,
    note: {
      id: created.id,
      user_id: created.userId,
      lesson_id: created.lessonId,
      segment_id: created.segmentId,
      timestamp_sec: created.timestampSec,
      body: created.body,
      content: created.body,
      created_at: created.createdAt.toISOString(),
    },
  };
}

export async function updateNote(userId: string, noteId: string, body: string) {
  const [updated] = await db
    .update(userLessonNotes)
    .set({ body: body.trim(), updatedAt: new Date() })
    .where(and(eq(userLessonNotes.id, noteId), eq(userLessonNotes.userId, userId)))
    .returning();

  if (!updated) throw new NotFoundError('Catatan tidak ditemukan.');

  return {
    ok: true,
    note: {
      id: updated.id,
      lesson_id: updated.lessonId,
      timestamp_sec: updated.timestampSec,
      body: updated.body,
      content: updated.body,
    },
  };
}

export async function deleteNote(userId: string, noteId: string) {
  await db
    .delete(userLessonNotes)
    .where(and(eq(userLessonNotes.id, noteId), eq(userLessonNotes.userId, userId)));
  return { ok: true, deleted: noteId };
}

export async function createBookmark(
  userId: string,
  dto: {
    lesson_id?: string;
    lessonId?: string;
    pdf_page?: number;
    page?: number;
    timestamp_sec?: number;
    ts?: number;
    label: string;
  }
) {
  const id = uid('bm');
  await db.insert(userBookmarks).values({
    id,
    userId,
    lessonId: dto.lesson_id || dto.lessonId || 'lsn_risalah_jamiah_01',
    pdfPage: dto.pdf_page ?? dto.page ?? 1,
    label: dto.label || 'Halaman Kitab',
    timestampSec: Math.max(0, Math.floor(dto.timestamp_sec ?? dto.ts ?? 0)),
  });

  const bundle = await getUserStateBundle(userId);
  return { ok: true, id, bookmarks: bundle?.bookmarks ?? [] };
}

export async function deleteBookmark(userId: string, bookmarkId: string) {
  await db
    .delete(userBookmarks)
    .where(and(eq(userBookmarks.id, bookmarkId), eq(userBookmarks.userId, userId)));
  return { ok: true, deleted: bookmarkId };
}

export async function logMindMapExport(
  userId: string,
  dto: {
    lesson_id?: string;
    lessonId?: string;
    title: string;
    style: string;
    palette: string;
    format: string;
  }
) {
  const lessonId = dto.lesson_id || dto.lessonId || 'lsn_risalah_jamiah_01';
  const id = uid('dmap');

  await db.transaction(async (tx) => {
    await tx.insert(userDownloadedMaps).values({
      id,
      userId,
      lessonId,
      title: dto.title || 'Tasyjir',
      style: dto.style || 'tasyjir_classic',
      palette: dto.palette || 'obsidian_gold',
      format: dto.format || 'SVG',
    });

    await tx.insert(userLearningEvents).values({
      id: uid('ev'),
      userId,
      lessonId,
      eventType: 'mindmap_export',
      videoTimestamp: 0,
      metadata: { format: dto.format, style: dto.style, palette: dto.palette },
    });
  });

  return { ok: true, id };
}

export async function trackLearningEvent(
  userId: string,
  dto: {
    lesson_id: string;
    event_type: string;
    video_timestamp: number;
    metadata: Record<string, unknown>;
  }
) {
  await db.insert(userLearningEvents).values({
    id: uid('ev'),
    userId,
    lessonId: dto.lesson_id,
    eventType: dto.event_type,
    videoTimestamp: Math.max(0, Math.floor(dto.video_timestamp || 0)),
    metadata: dto.metadata || {},
  });
  return { ok: true };
}
