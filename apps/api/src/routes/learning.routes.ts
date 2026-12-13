import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createBookmarkSchema,
  createNoteSchema,
  logMindMapExportSchema,
  saveProgressSchema,
  trackEventSchema,
  translateArabicSchema,
  updateNoteSchema,
} from '../validators/learning.validator.js';
import * as learningService from '../services/learning.service.js';
import * as translationService from '../services/translation.service.js';

export const learningRouter = Router();

learningRouter.get('/lessons', async (req, res) => {
  const programId = typeof req.query.program_id === 'string' ? req.query.program_id : undefined;
  const data = await learningService.listLessons(programId);
  res.json(data);
});

learningRouter.get('/lessons/:lessonId', async (req, res) => {
  const data = await learningService.getLessonPayload(
    String(req.params.lessonId),
    req.auth.user?.id
  );
  res.json(data);
});

learningRouter.put(
  '/lessons/:lessonId/progress',
  requireAuth,
  validate({ body: saveProgressSchema }),
  async (req, res) => {
    const data = await learningService.savePlaybackProgress(
      req.auth.user!.id,
      String(req.params.lessonId),
      req.body.position_sec
    );
    res.json(data);
  }
);

learningRouter.post('/lessons/:lessonId/complete', requireAuth, async (req, res) => {
  const data = await learningService.completeLesson(
    req.auth.user!.id,
    String(req.params.lessonId)
  );
  res.json(data);
});

learningRouter.get('/notes', requireAuth, async (req, res) => {
  const lessonId = typeof req.query.lesson_id === 'string' ? req.query.lesson_id : undefined;
  const data = await learningService.listNotes(req.auth.user!.id, lessonId);
  res.json(data);
});

learningRouter.post(
  '/notes',
  requireAuth,
  validate({ body: createNoteSchema }),
  async (req, res) => {
    const data = await learningService.createNote(req.auth.user!.id, req.body);
    res.status(201).json(data);
  }
);

learningRouter.patch(
  '/notes/:id',
  requireAuth,
  validate({ body: updateNoteSchema }),
  async (req, res) => {
    const data = await learningService.updateNote(
      req.auth.user!.id,
      String(req.params.id),
      req.body.body
    );
    res.json(data);
  }
);

learningRouter.delete('/notes/:id', requireAuth, async (req, res) => {
  const data = await learningService.deleteNote(req.auth.user!.id, String(req.params.id));
  res.json(data);
});

learningRouter.post(
  '/bookmarks',
  requireAuth,
  validate({ body: createBookmarkSchema }),
  async (req, res) => {
    const data = await learningService.createBookmark(req.auth.user!.id, req.body);
    res.status(201).json(data);
  }
);

learningRouter.delete('/bookmarks/:id', requireAuth, async (req, res) => {
  const data = await learningService.deleteBookmark(req.auth.user!.id, String(req.params.id));
  res.json(data);
});

learningRouter.post(
  '/mindmaps/exports',
  requireAuth,
  validate({ body: logMindMapExportSchema }),
  async (req, res) => {
    const data = await learningService.logMindMapExport(req.auth.user!.id, req.body);
    res.status(201).json(data);
  }
);

learningRouter.post(
  '/events',
  requireAuth,
  validate({ body: trackEventSchema }),
  async (req, res) => {
    const data = await learningService.trackLearningEvent(req.auth.user!.id, req.body);
    res.status(201).json(data);
  }
);

learningRouter.post(
  '/translate',
  validate({ body: translateArabicSchema }),
  async (req, res) => {
    const data = await translationService.translateArabicText(req.body, req.auth.user?.id);
    res.json(data);
  }
);
