import { and, asc, eq, or, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { enrollments, kitabPdfs, lessons, programs } from '../db/schema/index.js';
import { ForbiddenError, NotFoundError } from '../lib/errors.js';
import { renderPrintableKitabHtml } from '../lib/html.js';
import { uid } from '../lib/ids.js';

type ProgramRow = typeof programs.$inferSelect;
type KitabRow = typeof kitabPdfs.$inferSelect;

const TRACK_LABELS: Record<'live' | 'tasis' | 'tatwir' | 'tematik', string> = {
  live: 'Live Zoom',
  tasis: "Ta'sis",
  tatwir: 'Tatwir',
  tematik: 'Tematik',
};

export function formatProgramRow(r: ProgramRow) {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    arabicTitle: r.arabicTitle,
    coverImage: r.coverImage || `shared/kitab-covers/${r.slug}.png`,
    flyerNo: r.flyerNo,
    flyerLayout: r.flyerLayout,
    editionTag: r.editionTag,
    motif: r.motif,
    schedule: r.schedule,
    author: r.author,
    track: r.curriculumTrack,
    trackLabel: r.trackLabel,
    track_label: r.trackLabel,
    format: r.type,
    type: r.type,
    formatDetail: r.formatDetail,
    status: r.status,
    statusKey: r.statusKey,
    price: r.price,
    originalPrice: r.originalPrice ?? undefined,
    sessions: r.sessionsCount,
    sessions_count: r.sessionsCount,
    quota: `${r.quotaFilled} / ${r.quotaTotal} kursi`,
    quotaFilled: r.quotaFilled,
    quotaTotal: r.quotaTotal,
    quota_filled: r.quotaFilled,
    quota_total: r.quotaTotal,
    featured: r.featured,
    zoomUrl: r.zoomLink,
    waGroupUrl: r.waGroupLink,
    wa_group_link: r.waGroupLink,
    lessonId: r.lessonId,
    lesson_id: r.lessonId,
    pdfId: r.kitabPdfId || '',
    synopsis: r.synopsis,
  };
}

export function formatKitabRow(k: KitabRow) {
  return {
    id: k.id,
    title: k.title,
    arabicTitle: k.arabicTitle,
    arabic_title: k.arabicTitle,
    author: k.author,
    track: k.track,
    pages: k.totalPages,
    access: k.accessLabel,
    access_label: k.accessLabel,
    isPublic: k.isPublic,
    programId: k.programId,
    fileUrl: k.fileUrl || `/api/kitabs/${k.id}/download`,
    ocrStatus: k.ocrStatus,
    excerptAr: k.excerptAr,
    excerptId: k.excerptId,
  };
}

export async function listPrograms(filters: {
  track?: string;
  status?: string;
  q?: string;
  sort?: string;
}) {
  const track = filters.track || 'all';
  const status = filters.status || 'all';
  const q = (filters.q || '').trim().toLowerCase();
  const sort = filters.sort || 'default';

  let rows = await db
    .select()
    .from(programs)
    .orderBy(sql`CAST(NULLIF(regexp_replace(${programs.flyerNo}, '[^0-9]', '', 'g'), '') AS INTEGER) ASC NULLS LAST`, asc(programs.createdAt));

  rows = rows.filter((p) => {
    if (track === 'bundle') return p.type === 'Bundling';
    if (track !== 'all' && p.curriculumTrack !== track) return false;
    if (status !== 'all' && p.statusKey !== status) return false;
    if (q) {
      const hay = `${p.title} ${p.arabicTitle} ${p.author} ${p.synopsis} ${p.trackLabel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sort === 'price-asc') rows.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') rows.sort((a, b) => b.price - a.price);
  else if (sort === 'title') rows.sort((a, b) => a.title.localeCompare(b.title));

  return {
    total: rows.length,
    programs: rows.map(formatProgramRow),
  };
}

export async function getProgramByKey(key: string) {
  const [row] = await db
    .select()
    .from(programs)
    .where(or(eq(programs.id, key), eq(programs.slug, key)))
    .limit(1);

  if (!row) throw new NotFoundError('Program tidak ditemukan.');

  const attachedLessons = await db
    .select({
      id: lessons.id,
      sequenceNo: lessons.sequenceNo,
      title: lessons.title,
      teacher: lessons.teacher,
      durationSec: lessons.durationSec,
      syncStatus: lessons.syncStatus,
    })
    .from(lessons)
    .where(eq(lessons.programId, row.id))
    .orderBy(asc(lessons.sequenceNo));

  return {
    program: formatProgramRow(row),
    lessons: attachedLessons,
  };
}

export async function listKitabs(userId?: string | null, userRole?: string) {
  const rows = await db.select().from(kitabPdfs).orderBy(asc(kitabPdfs.createdAt));
  let enrolledSet = new Set<string>();

  if (userId) {
    const enr = await db
      .select({ programId: enrollments.programId })
      .from(enrollments)
      .where(and(eq(enrollments.userId, userId), eq(enrollments.paymentStatus, 'paid')));
    enrolledSet = new Set(enr.map((r) => r.programId));
  }

  return {
    total: rows.length,
    kitabs: rows.map((k) => ({
      ...formatKitabRow(k),
      canDownload: k.isPublic || userRole === 'admin' || enrolledSet.has(k.programId),
    })),
  };
}

export async function getKitabDownloadDocument(
  kitabId: string,
  user?: { id: string; role: string } | null
): Promise<{ html: string; redirectUrl?: string }> {
  const [k] = await db.select().from(kitabPdfs).where(eq(kitabPdfs.id, kitabId)).limit(1);
  if (!k) throw new NotFoundError('Kitab tidak ditemukan.');

  if (!k.isPublic && user?.role !== 'admin') {
    if (!user) {
      throw new ForbiddenError(
        'Kitab ini khusus peserta terdaftar. Silakan masuk dan daftar kelas terkait terlebih dahulu.'
      );
    }
    const [enrolled] = await db
      .select({ id: enrollments.id })
      .from(enrollments)
      .where(
        and(
          eq(enrollments.userId, user.id),
          eq(enrollments.programId, k.programId),
          eq(enrollments.paymentStatus, 'paid')
        )
      )
      .limit(1);

    if (!enrolled) {
      throw new ForbiddenError(
        'Kitab ini khusus peserta terdaftar. Silakan daftar kelas terkait terlebih dahulu.'
      );
    }
  }

  // If external CDN PDF URL is stored (not our own download endpoint), allow redirect
  if (k.fileUrl && /^https?:\/\//i.test(k.fileUrl)) {
    return { html: '', redirectUrl: k.fileUrl };
  }

  return {
    html: renderPrintableKitabHtml({
      title: k.title,
      arabicTitle: k.arabicTitle,
      author: k.author,
      totalPages: k.totalPages,
      excerptAr: k.excerptAr,
      excerptId: k.excerptId,
    }),
  };
}

export async function createProgram(dto: {
  title: string;
  author: string;
  arabicTitle?: string;
  track: 'live' | 'tasis' | 'tatwir' | 'tematik';
  price: number;
  originalPrice?: number | null;
  sessions: number;
  quotaTotal: number;
  schedule?: string;
  formatDetail?: string;
  zoomUrl?: string;
  waGroupUrl?: string;
  synopsis?: string;
  kitabPdfId?: string | null;
}) {
  const slug =
    dto.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    Math.floor(10 + Math.random() * 89);
  const id = 'prg_' + slug.replace(/-/g, '_');

  const allCount = (await db.select({ id: programs.id }).from(programs)).length;
  const trackLabel = TRACK_LABELS[dto.track];
  const format = dto.track === 'live' ? 'Live Zoom' : 'Rekaman';

  const [created] = await db
    .insert(programs)
    .values({
      id,
      slug,
      title: dto.title,
      arabicTitle: dto.arabicTitle || 'متن الكتاب التراثي',
      coverImage: 'shared/kitab-covers/langkah-belajar-fikih-pemula.png',
      flyerNo: String(allCount + 1).padStart(2, '0'),
      flyerLayout: 'editorial-split',
      editionTag: `${trackLabel.toUpperCase()} · BARU`,
      motif: 'octagram',
      schedule: dto.schedule || 'Akses Rekaman Selamanya',
      author: dto.author,
      curriculumTrack: dto.track,
      trackLabel,
      type: format,
      formatDetail: dto.formatDetail || `${dto.sessions} Sesi · PDF Arab + Terjemah · Tasyjir`,
      status: dto.track === 'live' ? 'Pendaftaran Dibuka' : 'Akses Selamanya',
      statusKey: dto.track === 'live' ? 'open' : 'lifetime',
      price: dto.price,
      originalPrice: dto.originalPrice ?? null,
      sessionsCount: dto.sessions,
      quotaTotal: dto.quotaTotal,
      zoomLink: dto.zoomUrl || 'https://zoom.us/j/98421034561',
      waGroupLink: dto.waGroupUrl || 'https://chat.whatsapp.com/',
      lessonId: 'lsn_risalah_jamiah_01',
      kitabPdfId: dto.kitabPdfId || null,
      synopsis:
        dto.synopsis || 'Program baru diterbitkan melalui Admin CMS Akademi Taufiqul Mubtadiin.',
    })
    .returning();

  return formatProgramRow(created);
}

export async function updateProgram(
  id: string,
  dto: Partial<{
    title: string;
    arabicTitle: string;
    author: string;
    track: 'live' | 'tasis' | 'tatwir' | 'tematik';
    price: number;
    originalPrice: number | null;
    sessions: number;
    quotaTotal: number;
    schedule: string;
    formatDetail: string;
    zoomUrl: string;
    waGroupUrl: string;
    synopsis: string;
    kitabPdfId: string | null;
  }>
) {
  const [existing] = await db.select().from(programs).where(eq(programs.id, id)).limit(1);
  if (!existing) throw new NotFoundError('Program tidak ditemukan.');

  const nextTrack = dto.track ?? existing.curriculumTrack;
  const [updated] = await db
    .update(programs)
    .set({
      title: dto.title ?? existing.title,
      arabicTitle: dto.arabicTitle ?? existing.arabicTitle,
      author: dto.author ?? existing.author,
      curriculumTrack: nextTrack,
      trackLabel: TRACK_LABELS[nextTrack] ?? existing.trackLabel,
      price: dto.price ?? existing.price,
      originalPrice: dto.originalPrice !== undefined ? dto.originalPrice : existing.originalPrice,
      sessionsCount: dto.sessions ?? existing.sessionsCount,
      quotaTotal: dto.quotaTotal ?? existing.quotaTotal,
      schedule: dto.schedule ?? existing.schedule,
      formatDetail: dto.formatDetail ?? existing.formatDetail,
      zoomLink: dto.zoomUrl ?? existing.zoomLink,
      waGroupLink: dto.waGroupUrl ?? existing.waGroupLink,
      synopsis: dto.synopsis ?? existing.synopsis,
      kitabPdfId: dto.kitabPdfId !== undefined ? dto.kitabPdfId : existing.kitabPdfId,
      updatedAt: new Date(),
    })
    .where(eq(programs.id, id))
    .returning();

  return formatProgramRow(updated);
}

export async function deleteProgram(id: string) {
  const [deleted] = await db.delete(programs).where(eq(programs.id, id)).returning({ id: programs.id });
  if (!deleted) throw new NotFoundError('Program tidak ditemukan.');
  return { deleted: deleted.id };
}

export async function createKitab(dto: {
  title: string;
  arabicTitle: string;
  author: string;
  track: string;
  totalPages: number;
  accessLabel: string;
  isPublic: boolean;
  programId: string;
  fileUrl: string;
  excerptAr: string;
  excerptId: string;
}) {
  const id = uid('ktb');
  const [created] = await db
    .insert(kitabPdfs)
    .values({
      id,
      title: dto.title,
      arabicTitle: dto.arabicTitle,
      author: dto.author,
      track: dto.track,
      totalPages: dto.totalPages,
      accessLabel: dto.accessLabel,
      isPublic: dto.isPublic,
      programId: dto.programId,
      fileUrl: dto.fileUrl || `/api/kitabs/${id}/download`,
      excerptAr: dto.excerptAr,
      excerptId: dto.excerptId,
    })
    .returning();

  return formatKitabRow(created);
}

export async function updateKitab(
  id: string,
  dto: Partial<{
    title: string;
    arabicTitle: string;
    author: string;
    track: string;
    totalPages: number;
    accessLabel: string;
    isPublic: boolean;
    programId: string;
    fileUrl: string;
    excerptAr: string;
    excerptId: string;
  }>
) {
  const [existing] = await db.select().from(kitabPdfs).where(eq(kitabPdfs.id, id)).limit(1);
  if (!existing) throw new NotFoundError('Kitab tidak ditemukan.');

  const [updated] = await db
    .update(kitabPdfs)
    .set({
      ...dto,
      updatedAt: new Date(),
    })
    .where(eq(kitabPdfs.id, id))
    .returning();

  return formatKitabRow(updated);
}

export async function deleteKitab(id: string) {
  const [deleted] = await db
    .delete(kitabPdfs)
    .where(eq(kitabPdfs.id, id))
    .returning({ id: kitabPdfs.id });
  if (!deleted) throw new NotFoundError('Kitab tidak ditemukan.');
  return { deleted: deleted.id };
}
