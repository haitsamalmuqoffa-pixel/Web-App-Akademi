import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  ingestPipelineSchema,
  updateSettingsSchema,
  verifySegmentSchema,
} from '../validators/admin.validator.js';
import {
  createKitabSchema,
  createProgramSchema,
  updateKitabSchema,
  updateProgramSchema,
} from '../validators/catalog.validator.js';
import {
  createPromoSchema,
  updateOrderStatusSchema,
} from '../validators/commerce.validator.js';
import * as adminAnalyticsService from '../services/admin-analytics.service.js';
import * as catalogService from '../services/catalog.service.js';
import * as commerceService from '../services/commerce.service.js';
import * as configService from '../services/config.service.js';
import * as pipelineService from '../services/pipeline.service.js';

export const adminRouter = Router();

// All /api/admin/* endpoints strictly require an authenticated admin session
adminRouter.use(requireAuth, requireAdmin);

// Analytics & KPIs (PostgreSQL CTE Cohorts & Friction Score Heatmap)
adminRouter.get('/analytics', async (_req, res) => {
  const data = await adminAnalyticsService.getAdminAnalytics();
  res.json(data);
});

// Smart Video-to-PDF-MindMap Review Studio & Ingestion Pipeline
adminRouter.get('/review-studio', async (_req, res) => {
  const data = await pipelineService.getReviewStudio();
  res.json(data);
});

adminRouter.patch(
  '/segments/:id/verify',
  validate({ body: verifySegmentSchema }),
  async (req, res) => {
    const data = await pipelineService.verifySegment(
      String(req.params.id),
      req.body.translation_id
    );
    res.json(data);
  }
);

adminRouter.post(
  '/pipeline/ingest',
  validate({ body: ingestPipelineSchema }),
  async (req, res) => {
    const data = await pipelineService.runIngestionPipeline(req.body, req.auth.user!.id);
    res.status(201).json(data);
  }
);

// Programs CMS CRUD
adminRouter.post('/programs', validate({ body: createProgramSchema }), async (req, res) => {
  const program = await catalogService.createProgram(req.body);
  res.status(201).json({ ok: true, program });
});

adminRouter.put('/programs/:id', validate({ body: updateProgramSchema }), async (req, res) => {
  const program = await catalogService.updateProgram(String(req.params.id), req.body);
  res.json({ ok: true, program });
});

adminRouter.delete('/programs/:id', async (req, res) => {
  const result = await catalogService.deleteProgram(String(req.params.id));
  res.json({ ok: true, ...result });
});

// Kitab PDF Library CMS CRUD
adminRouter.post('/kitabs', validate({ body: createKitabSchema }), async (req, res) => {
  const kitab = await catalogService.createKitab(req.body);
  res.status(201).json({ ok: true, kitab });
});

adminRouter.put('/kitabs/:id', validate({ body: updateKitabSchema }), async (req, res) => {
  const kitab = await catalogService.updateKitab(String(req.params.id), req.body);
  res.json({ ok: true, kitab });
});

adminRouter.delete('/kitabs/:id', async (req, res) => {
  const result = await catalogService.deleteKitab(String(req.params.id));
  res.json({ ok: true, ...result });
});

// Promo Codes CMS CRUD
adminRouter.get('/promos', async (_req, res) => {
  const promos = await commerceService.listPromos();
  res.json({ total: promos.length, promos });
});

adminRouter.post('/promos', validate({ body: createPromoSchema }), async (req, res) => {
  const promo = await commerceService.createPromo(req.body);
  res.status(201).json({ ok: true, promo });
});

adminRouter.delete('/promos/:code', async (req, res) => {
  const result = await commerceService.deletePromo(String(req.params.code));
  res.json({ ok: true, ...result });
});

// Orders, Enrollments & CSV Export
adminRouter.get('/enrollments', async (req, res) => {
  const limit = Number(req.query.limit) > 0 ? Math.min(200, Number(req.query.limit)) : 50;
  const data = await commerceService.listAdminOrders(limit);
  res.json(data);
});

adminRouter.patch(
  '/orders/:id/status',
  validate({ body: updateOrderStatusSchema }),
  async (req, res) => {
    const data = await commerceService.updateOrderStatus(
      String(req.params.id),
      req.body.status
    );
    res.json(data);
  }
);

adminRouter.get('/export/participants.csv', async (_req, res) => {
  const csv = await commerceService.exportParticipantsCsv();
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    'attachment; filename="peserta-akademi-taufiqul-mubtadiin.csv"'
  );
  res.send(csv);
});

// Academy Settings (Community Links, External Checkout Links, Dashboard Announcement)
adminRouter.patch('/settings', validate({ body: updateSettingsSchema }), async (req, res) => {
  const settings = await configService.updateSettings(req.body);
  res.json({ ok: true, settings });
});
