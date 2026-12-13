import { and, desc, eq, isNotNull, ne } from 'drizzle-orm';
import { db } from '../db/index.js';
import { enrollments, lessons, programs, userPlaybackState } from '../db/schema/index.js';
import { NotFoundError } from '../lib/errors.js';
import { formatProgramRow } from './catalog.service.js';
import { getSettingsMap } from './config.service.js';
import { getUserStateBundle } from './user.service.js';

export async function getSantriDashboard(userId: string) {
  const [bundle, allProgramRows, certs, lastPlaybackRows, settings] = await Promise.all([
    getUserStateBundle(userId),
    db.select().from(programs),
    db
      .select({
        enrollment_id: enrollments.id,
        certificate_no: enrollments.certificateNo,
        paid_at: enrollments.paidAt,
        title: programs.title,
        track_label: programs.trackLabel,
      })
      .from(enrollments)
      .innerJoin(programs, eq(programs.id, enrollments.programId))
      .where(
        and(
          eq(enrollments.userId, userId),
          isNotNull(enrollments.certificateNo),
          ne(enrollments.certificateNo, '')
        )
      ),
    db
      .select({
        lesson_id: userPlaybackState.lessonId,
        position_sec: userPlaybackState.positionSec,
        title: lessons.title,
        duration_sec: lessons.durationSec,
      })
      .from(userPlaybackState)
      .innerJoin(lessons, eq(lessons.id, userPlaybackState.lessonId))
      .where(eq(userPlaybackState.userId, userId))
      .orderBy(desc(userPlaybackState.updatedAt))
      .limit(1),
    getSettingsMap(),
  ]);

  if (!bundle) throw new NotFoundError('Akun peserta tidak ditemukan.');

  const allProgs = allProgramRows.map(formatProgramRow);
  const enrolledSet = new Set(bundle.enrolledIds);
  const enrolledPrograms = allProgs.filter((p) => enrolledSet.has(p.id));

  const trackStats = (['tasis', 'tatwir', 'tematik'] as const).map((tr) => {
    const total = allProgs.filter((p) => p.track === tr && p.format !== 'Bundling').length;
    const owned = enrolledPrograms.filter((p) => p.track === tr && p.format !== 'Bundling').length;
    return {
      track: tr,
      owned,
      total,
      pct: total ? Math.round((owned / total) * 100) : 0,
    };
  });

  return {
    ...bundle,
    enrolledPrograms,
    trackStats,
    certificates: certs.map((c) => ({
      ...c,
      paid_at: c.paid_at.toISOString(),
    })),
    continueWatching: lastPlaybackRows[0] ?? null,
    settings,
  };
}
