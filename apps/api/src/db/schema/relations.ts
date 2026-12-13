import { relations } from 'drizzle-orm';
import { users, sessions, accounts } from './auth.schema.js';
import { kitabPdfs, programs } from './catalog.schema.js';
import { lessons, lessonPdfSyncs, lessonMindmaps, ingestionJobs } from './learning.schema.js';
import { promoCodes, orders, enrollments } from './commerce.schema.js';
import {
  userPlaybackState,
  userBookmarks,
  userLessonNotes,
  userSavedIbarat,
  userDownloadedMaps,
} from './study.schema.js';
import { userLearningEvents, ibaratSearchLogs } from './analytics.schema.js';

export const usersRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
  accounts: many(accounts),
  orders: many(orders),
  enrollments: many(enrollments),
  playbackStates: many(userPlaybackState),
  bookmarks: many(userBookmarks),
  lessonNotes: many(userLessonNotes),
  savedIbarat: many(userSavedIbarat),
  downloadedMaps: many(userDownloadedMaps),
  learningEvents: many(userLearningEvents),
  ibaratSearchLogs: many(ibaratSearchLogs),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

export const kitabPdfsRelations = relations(kitabPdfs, ({ many }) => ({
  programs: many(programs),
  lessons: many(lessons),
}));

export const programsRelations = relations(programs, ({ one, many }) => ({
  kitabPdf: one(kitabPdfs, { fields: [programs.kitabPdfId], references: [kitabPdfs.id] }),
  lessons: many(lessons),
  orders: many(orders),
  enrollments: many(enrollments),
  ingestionJobs: many(ingestionJobs),
}));

export const lessonsRelations = relations(lessons, ({ one, many }) => ({
  program: one(programs, { fields: [lessons.programId], references: [programs.id] }),
  kitabPdf: one(kitabPdfs, { fields: [lessons.kitabPdfId], references: [kitabPdfs.id] }),
  syncSegments: many(lessonPdfSyncs),
  mindmap: one(lessonMindmaps, { fields: [lessons.id], references: [lessonMindmaps.lessonId] }),
  ingestionJobs: many(ingestionJobs),
  playbackStates: many(userPlaybackState),
  bookmarks: many(userBookmarks),
  notes: many(userLessonNotes),
  learningEvents: many(userLearningEvents),
}));

export const lessonPdfSyncsRelations = relations(lessonPdfSyncs, ({ one }) => ({
  lesson: one(lessons, { fields: [lessonPdfSyncs.lessonId], references: [lessons.id] }),
}));

export const lessonMindmapsRelations = relations(lessonMindmaps, ({ one }) => ({
  lesson: one(lessons, { fields: [lessonMindmaps.lessonId], references: [lessons.id] }),
}));

export const ingestionJobsRelations = relations(ingestionJobs, ({ one }) => ({
  lesson: one(lessons, { fields: [ingestionJobs.lessonId], references: [lessons.id] }),
  program: one(programs, { fields: [ingestionJobs.programId], references: [programs.id] }),
  creator: one(users, { fields: [ingestionJobs.createdBy], references: [users.id] }),
}));

export const promoCodesRelations = relations(promoCodes, ({ many }) => ({
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  program: one(programs, { fields: [orders.programId], references: [programs.id] }),
  promo: one(promoCodes, { fields: [orders.discountCode], references: [promoCodes.code] }),
  enrollments: many(enrollments),
}));

export const enrollmentsRelations = relations(enrollments, ({ one }) => ({
  user: one(users, { fields: [enrollments.userId], references: [users.id] }),
  program: one(programs, { fields: [enrollments.programId], references: [programs.id] }),
  order: one(orders, { fields: [enrollments.orderId], references: [orders.id] }),
}));
