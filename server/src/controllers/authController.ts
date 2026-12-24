import type { RequestHandler } from 'express';
import { logger } from '../lib/logger';
import { getUserId } from '../middleware/requireAuth';
import type { AuthService } from '../services/authService';
import { logInSchema, signUpSchema } from '../validation/authSchemas';
import { parseInput } from '../validation/parseInput';

export interface AuthController {
  signUp: RequestHandler;
  logIn: RequestHandler;
  logOut: RequestHandler;
  me: RequestHandler;
}

export function createAuthController(authService: AuthService): AuthController {
  return {
    signUp: async (req, res, next) => {
      try {
        const session = await authService.signUp(parseInput(signUpSchema, req.body));
        res.status(201).json(session);
      } catch (err) {
        next(err);
      }
    },

    logIn: async (req, res, next) => {
      try {
        res.json(await authService.logIn(parseInput(logInSchema, req.body)));
      } catch (err) {
        next(err);
      }
    },

    // Tokens are stateless, so logging out means the client discards its token
    logOut: (_req, res, next) => {
      try {
        logger.info({ userId: getUserId(res) }, 'User logged out');
        res.status(204).end();
      } catch (err) {
        next(err);
      }
    },

    me: async (_req, res, next) => {
      try {
        res.json({ user: await authService.getProfile(getUserId(res)) });
      } catch (err) {
        next(err);
      }
    },
  };
}
