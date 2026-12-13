import { and, desc, eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import {
  DEFAULT_STUDY_PREFS,
  enrollments,
  orders,
  userBookmarks,
  userDownloadedMaps,
  userPlaybackState,
  userSavedIbarat,
  users,
  type StudyPrefs,
} from '../db/schema/index.js';
import { NotFoundError } from '../lib/errors.js';

export async function getUserStateBundle(userId: string) {
  const [userRow] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      whatsapp: users.whatsapp,
      role: users.role,
      utmSource: users.utmSource,
      studyPrefs: users.studyPrefs,
      image: users.image,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!userRow) return null;

  const [enrolledRows, orderRows, bookmarkRows, savedIbaratRows, downloadedMapRows, playbackRows] =
    await Promise.all([
      db
        .select({
          id: enrollments.id,
          program_id: enrollments.programId,
          progress_pct: enrollments.progressPct,
          certificate_no: enrollments.certificateNo,
          paid_at: enrollments.paidAt,
        })
        .from(enrollments)
        .where(and(eq(enrollments.userId, userId), eq(enrollments.paymentStatus, 'paid'))),

      db
        .select()
        .from(orders)
        .where(eq(orders.userId, userId))
        .orderBy(desc(orders.createdAt))
        .limit(30),

      db
        .select()
        .from(userBookmarks)
        .where(eq(userBookmarks.userId, userId))
        .orderBy(desc(userBookmarks.createdAt))
        .limit(30),

      db
        .select()
        .from(userSavedIbarat)
        .where(eq(userSavedIbarat.userId, userId))
        .orderBy(desc(userSavedIbarat.createdAt))
        .limit(40),

      db
        .select()
        .from(userDownloadedMaps)
        .where(eq(userDownloadedMaps.userId, userId))
        .orderBy(desc(userDownloadedMaps.createdAt))
        .limit(20),

      db
        .select({
          lessonId: userPlaybackState.lessonId,
          positionSec: userPlaybackState.positionSec,
        })
        .from(userPlaybackState)
        .where(eq(userPlaybackState.userId, userId)),
    ]);

  const formattedOrders = orderRows.map((o) => {
    const dateStr = (o.paidAt || o.createdAt).toISOString().slice(0, 10);
    return {
      // Unified fields supporting both React SPA (snake_case) & legacy consumers (camelCase)
      id: o.id,
      orderId: o.id,
      invoice_no: o.invoiceNo,
      program_id: o.programId,
      programId: o.programId,
      program_title: o.programTitle,
      title: o.programTitle,
      amount: o.amount,
      discountCode: o.discountCode || '',
      discount_code: o.discountCode || '',
      addon_print: o.addonPrint,
      payment_method: o.paymentMethod,
      method: o.paymentMethod,
      payment_status: o.paymentStatus,
      paymentStatus: o.paymentStatus,
      status:
        o.paymentStatus === 'paid'
          ? 'Terverifikasi'
          : o.paymentStatus === 'pending'
            ? 'Menunggu Bayar'
            : 'Kedaluwarsa',
      created_at: dateStr,
      date: dateStr,
    };
  });

  const formattedBookmarks = bookmarkRows.map((b) => ({
    id: b.id,
    lesson_id: b.lessonId,
    lessonId: b.lessonId,
    pdf_page: b.pdfPage,
    page: b.pdfPage,
    label: b.label,
    timestamp_sec: b.timestampSec,
    ts: b.timestampSec,
  }));

  const formattedIbarat = savedIbaratRows.map((s) => ({
    id: s.id,
    book_id: s.bookId,
    book_title: s.bookTitle,
    author: s.author,
    volume: s.volume,
    page: s.page,
    arabic: s.arabic,
    translation_id: s.translationId,
  }));

  const formattedMaps = downloadedMapRows.map((m) => ({
    id: m.id,
    lesson_id: m.lessonId || '',
    lessonId: m.lessonId || '',
    title: m.title,
    style: m.style,
    palette: m.palette,
    format: m.format,
    date: m.createdAt.toISOString().slice(0, 10),
  }));

  const playbackPos: Record<string, number> = {};
  for (const r of playbackRows) {
    playbackPos[r.lessonId] = r.positionSec;
  }

  return {
    user: {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      whatsapp: userRow.whatsapp,
      role: userRow.role,
      utm_source: userRow.utmSource,
      study_prefs: userRow.studyPrefs ?? DEFAULT_STUDY_PREFS,
      image: userRow.image,
      created_at: userRow.createdAt.toISOString(),
      loggedIn: true,
    },
    enrolledIds: enrolledRows.map((e) => e.program_id),
    enrollments: enrolledRows,
    orders: formattedOrders,
    bookmarks: formattedBookmarks,
    savedIbarat: formattedIbarat,
    downloadedMaps: formattedMaps,
    playbackPos,
  };
}

export async function updateProfile(
  userId: string,
  dto: { name?: string; whatsapp?: string }
) {
  const [cur] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!cur) throw new NotFoundError('User tidak ditemukan.');

  const nextName = dto.name !== undefined ? dto.name.trim() || cur.name : cur.name;
  const nextWhatsapp = dto.whatsapp !== undefined ? dto.whatsapp.trim() : cur.whatsapp;

  // Security: role is intentionally never writable from profile updates
  await db
    .update(users)
    .set({
      name: nextName,
      whatsapp: nextWhatsapp,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));

  return getUserStateBundle(userId);
}

export async function updateStudyPreferences(
  userId: string,
  partialPrefs: Partial<StudyPrefs>
) {
  const [cur] = await db
    .select({ studyPrefs: users.studyPrefs })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!cur) throw new NotFoundError('User tidak ditemukan.');

  const merged: StudyPrefs = {
    ...DEFAULT_STUDY_PREFS,
    ...(cur.studyPrefs || {}),
    ...partialPrefs,
  };

  await db
    .update(users)
    .set({ studyPrefs: merged, updatedAt: new Date() })
    .where(eq(users.id, userId));

  return merged;
}
