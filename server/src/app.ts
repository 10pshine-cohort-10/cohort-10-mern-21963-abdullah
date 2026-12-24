import express from 'express';
import helmet from 'helmet';
import { createAuthController } from './controllers/authController';
import { createNoteController } from './controllers/noteController';
import { httpLogger } from './lib/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { createRequireAuth } from './middleware/requireAuth';
import { createAuthRouter } from './routes/authRoutes';
import { healthRouter } from './routes/health';
import { createNoteRouter } from './routes/noteRoutes';
import type { AuthService } from './services/authService';
import type { NoteService } from './services/noteService';
import type { TokenService } from './services/tokenService';

export interface AppDependencies {
  authService: AuthService;
  noteService: NoteService;
  tokenService: TokenService;
}

export function createApp({
  authService,
  noteService,
  tokenService,
}: AppDependencies): express.Express {
  const app = express();
  const requireAuth = createRequireAuth(tokenService);

  app.disable('x-powered-by');
  app.use(httpLogger);
  app.use(helmet());
  app.use(express.json({ limit: '2mb' }));

  app.use('/health', healthRouter);
  app.use('/api/auth', createAuthRouter(createAuthController(authService), requireAuth));
  app.use('/api/notes', createNoteRouter(createNoteController(noteService), requireAuth));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
