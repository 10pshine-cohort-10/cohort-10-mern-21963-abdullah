import type { RequestHandler, Response } from 'express';
import { AppError } from '../lib/AppError';
import type { TokenService } from '../services/tokenService';

const BEARER_PREFIX = 'Bearer ';

function unauthorized(): AppError {
  return new AppError(401, 'UNAUTHORIZED', 'Authentication is required');
}

export function createRequireAuth(tokens: TokenService): RequestHandler {
  return (req, res, next) => {
    const header = req.headers.authorization;
    const userId = header?.startsWith(BEARER_PREFIX)
      ? tokens.verify(header.slice(BEARER_PREFIX.length))
      : null;

    if (userId === null) {
      next(unauthorized());
      return;
    }

    res.locals.userId = userId;
    next();
  };
}

export function getUserId(res: Response): number {
  const { userId } = res.locals;
  if (userId === undefined) {
    throw unauthorized();
  }
  return userId;
}
