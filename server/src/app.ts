import express from 'express';
import { httpLogger } from './lib/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { healthRouter } from './routes/health';

export function createApp(): express.Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(httpLogger);
  app.use(express.json({ limit: '2mb' }));

  app.use('/health', healthRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
