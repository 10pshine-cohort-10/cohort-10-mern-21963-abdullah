import express from 'express';
import { createAuthController } from './controllers/authController';
import { httpLogger } from './lib/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { createRequireAuth } from './middleware/requireAuth';
import { createAuthRouter } from './routes/authRoutes';
import { healthRouter } from './routes/health';
import type { AuthService } from './services/authService';
import type { TokenService } from './services/tokenService';

export interface AppDependencies {
  authService: AuthService;
  tokenService: TokenService;
}

export function createApp({ authService, tokenService }: AppDependencies): express.Express {
  const app = express();
  const requireAuth = createRequireAuth(tokenService);

  app.disable('x-powered-by');
  app.use(httpLogger);
  app.use(express.json({ limit: '2mb' }));

  app.use('/health', healthRouter);
  app.use('/api/auth', createAuthRouter(createAuthController(authService), requireAuth));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
