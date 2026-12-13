import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { ibaratRateLimiter } from '../middleware/rate-limit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { saveIbaratSchema, searchIbaratQuerySchema } from '../validators/ibarat.validator.js';
import * as ibaratService from '../services/ibarat.service.js';

export const ibaratRouter = Router();

ibaratRouter.get(
  '/search',
  ibaratRateLimiter,
  validate({ query: searchIbaratQuerySchema }),
  async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const category = typeof req.query.category === 'string' ? req.query.category : 'all';
    const data = await ibaratService.searchIbarat({
      q,
      category,
      userId: req.auth.user?.id,
    });
    res.json(data);
  }
);

ibaratRouter.post(
  '/saved',
  requireAuth,
  validate({ body: saveIbaratSchema }),
  async (req, res) => {
    const data = await ibaratService.saveIbarat(req.auth.user!.id, req.body);
    res.status(201).json(data);
  }
);

ibaratRouter.delete('/saved/:id', requireAuth, async (req, res) => {
  const data = await ibaratService.deleteSavedIbarat(req.auth.user!.id, String(req.params.id));
  res.json(data);
});
