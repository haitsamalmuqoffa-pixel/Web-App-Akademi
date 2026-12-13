import { Router } from 'express';
import * as configService from '../services/config.service.js';

export const healthRouter = Router();

healthRouter.get('/health', async (_req, res) => {
  const data = await configService.getHealthStatus();
  res.json(data);
});

healthRouter.get('/config', async (_req, res) => {
  const data = await configService.getPublicConfig();
  res.json(data);
});
