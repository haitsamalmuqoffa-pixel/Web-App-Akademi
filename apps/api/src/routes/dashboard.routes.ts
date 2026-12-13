import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import * as dashboardService from '../services/dashboard.service.js';
import * as certificateService from '../services/certificate.service.js';

export const dashboardRouter = Router();

dashboardRouter.get('/dashboard/santri', requireAuth, async (req, res) => {
  const data = await dashboardService.getSantriDashboard(req.auth.user!.id);
  res.json(data);
});

dashboardRouter.get('/certificates/:key', async (req, res) => {
  const html = await certificateService.getCertificateHtml(String(req.params.key));
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});
