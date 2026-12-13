import { Router } from 'express';
import { healthRouter } from './health.routes.js';
import { userRouter } from './user.routes.js';
import { catalogRouter } from './catalog.routes.js';
import { commerceRouter } from './commerce.routes.js';
import { learningRouter } from './learning.routes.js';
import { ibaratRouter } from './ibarat.routes.js';
import { dashboardRouter } from './dashboard.routes.js';
import { adminRouter } from './admin.routes.js';
import { NotFoundError } from '../lib/errors.js';

export const apiRouter = Router();

// Disable HTTP caching for dynamic API responses
apiRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

apiRouter.use('/', healthRouter);
apiRouter.use('/users', userRouter);
apiRouter.use('/', catalogRouter);
apiRouter.use('/', commerceRouter);
apiRouter.use('/', learningRouter);
apiRouter.use('/ibarat', ibaratRouter);
apiRouter.use('/', dashboardRouter);
apiRouter.use('/admin', adminRouter);

apiRouter.use((req, _res, next) => {
  next(new NotFoundError(`Endpoint tidak ditemukan: ${req.method} ${req.originalUrl}`));
});
