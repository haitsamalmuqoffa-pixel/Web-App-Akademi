import { eq, or } from 'drizzle-orm';
import { db } from '../db/index.js';
import { enrollments, programs, users } from '../db/schema/index.js';
import { NotFoundError } from '../lib/errors.js';
import { renderCertificateHtml } from '../lib/html.js';

export async function getCertificateHtml(certKey: string): Promise<string> {
  const [row] = await db
    .select({
      id: enrollments.id,
      certificateNo: enrollments.certificateNo,
      paidAt: enrollments.paidAt,
      studentName: users.name,
      programTitle: programs.title,
      trackLabel: programs.trackLabel,
    })
    .from(enrollments)
    .innerJoin(users, eq(users.id, enrollments.userId))
    .innerJoin(programs, eq(programs.id, enrollments.programId))
    .where(or(eq(enrollments.id, certKey), eq(enrollments.certificateNo, certKey)))
    .limit(1);

  if (!row || !row.certificateNo) {
    throw new NotFoundError('E-Sertifikat tidak ditemukan atau belum diterbitkan.');
  }

  return renderCertificateHtml({
    studentName: row.studentName,
    programTitle: row.programTitle,
    trackLabel: row.trackLabel,
    certificateNo: row.certificateNo,
  });
}
