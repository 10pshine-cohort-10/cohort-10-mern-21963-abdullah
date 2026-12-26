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

// Express 5 forwards thrown errors and rejected promises to the error handler
export function createAuthController(auth: AuthService): AuthController {
  return {
    signUp: (req, res) =>
      auth.signUp(parseInput(signUpSchema, req.body)).then((session) => {
        res.status(201).json(session);
      }),

    logIn: (req, res) =>
      auth.logIn(parseInput(logInSchema, req.body)).then((session) => {
        res.json(session);
      }),

    // Tokens are stateless, so the client logs out by discarding its token
    logOut: (_req, res) => {
      logger.info({ userId: getUserId(res) }, 'User logged out');
      res.status(204).end();
    },

    me: (_req, res) =>
      auth.getProfile(getUserId(res)).then((user) => {
        res.json({ user });
      }),
  };
}
