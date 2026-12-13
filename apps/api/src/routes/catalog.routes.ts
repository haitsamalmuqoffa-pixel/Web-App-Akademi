import { Router } from 'express';
import { validate } from '../middleware/validate.middleware.js';
import { listProgramsQuerySchema } from '../validators/catalog.validator.js';
import * as catalogService from '../services/catalog.service.js';

export const catalogRouter = Router();

catalogRouter.get(
  '/programs',
  validate({ query: listProgramsQuerySchema }),
  async (req, res) => {
    const data = await catalogService.listPrograms(req.query as Record<string, string>);
    res.json(data);
  }
);

catalogRouter.get('/programs/:key', async (req, res) => {
  const data = await catalogService.getProgramByKey(String(req.params.key));
  res.json(data);
});

catalogRouter.get('/kitabs', async (req, res) => {
  const data = await catalogService.listKitabs(req.auth.user?.id, req.auth.user?.role);
  res.json(data);
});

catalogRouter.get('/kitabs/:id/download', async (req, res) => {
  const doc = await catalogService.getKitabDownloadDocument(
    String(req.params.id),
    req.auth.user
  );
  if (doc.redirectUrl) {
    res.redirect(302, doc.redirectUrl);
    return;
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(doc.html);
});
