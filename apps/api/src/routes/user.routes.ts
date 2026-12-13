import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { updateProfileSchema, updateStudyPrefsSchema } from '../validators/user.validator.js';
import * as userService from '../services/user.service.js';

export const userRouter = Router();

userRouter.get('/me', async (req, res) => {
  if (!req.auth.authenticated || !req.auth.user) {
    res.json({
      authenticated: false,
      user: null,
      enrolledIds: [],
      enrollments: [],
      orders: [],
      bookmarks: [],
      savedIbarat: [],
      downloadedMaps: [],
      playbackPos: {},
    });
    return;
  }

  const bundle = await userService.getUserStateBundle(req.auth.user.id);
  res.json({
    authenticated: Boolean(bundle),
    ...(bundle || { user: null }),
  });
});

userRouter.patch(
  '/profile',
  requireAuth,
  validate({ body: updateProfileSchema }),
  async (req, res) => {
    const bundle = await userService.updateProfile(req.auth.user!.id, req.body);
    res.json({ ok: true, ...bundle });
  }
);

userRouter.patch(
  '/preferences',
  requireAuth,
  validate({ body: updateStudyPrefsSchema }),
  async (req, res) => {
    const studyPrefs = await userService.updateStudyPreferences(req.auth.user!.id, req.body);
    res.json({ ok: true, study_prefs: studyPrefs });
  }
);
