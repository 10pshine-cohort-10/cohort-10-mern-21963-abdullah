import { Router, type RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import type { AuthController } from '../controllers/authController';

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export function createAuthRouter(controller: AuthController, requireAuth: RequestHandler): Router {
  const router = Router();
  const credentialLimiter = rateLimit({
    windowMs: FIFTEEN_MINUTES_MS,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      error: { code: 'TOO_MANY_REQUESTS', message: 'Too many attempts, try again later' },
    },
  });

  router.post('/signup', credentialLimiter, controller.signUp);
  router.post('/login', credentialLimiter, controller.logIn);
  router.post('/logout', requireAuth, controller.logOut);
  router.get('/me', requireAuth, controller.me);

  return router;
}
