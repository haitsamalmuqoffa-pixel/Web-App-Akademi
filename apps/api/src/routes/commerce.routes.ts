import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { checkoutRateLimiter } from '../middleware/rate-limit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  checkoutSchema,
  paymentWebhookSchema,
  validatePromoSchema,
} from '../validators/commerce.validator.js';
import * as commerceService from '../services/commerce.service.js';

export const commerceRouter = Router();

commerceRouter.post(
  '/promos/validate',
  validate({ body: validatePromoSchema }),
  async (req, res) => {
    const data = await commerceService.validatePromo(req.body.code);
    res.json(data);
  }
);

commerceRouter.post(
  '/checkout',
  requireAuth,
  checkoutRateLimiter,
  validate({ body: checkoutSchema }),
  async (req, res) => {
    const data = await commerceService.createCheckout(req.auth.user!.id, req.body);
    res.status(201).json(data);
  }
);

commerceRouter.post(
  '/webhooks/payment',
  validate({ body: paymentWebhookSchema }),
  async (req, res) => {
    const sig = req.header('x-webhook-signature');
    const data = await commerceService.processPaymentWebhook(req.body, req.rawBody, sig);
    res.json(data);
  }
);
