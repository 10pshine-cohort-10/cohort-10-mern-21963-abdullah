import type { RequestHandler, Response } from 'express';
import { unauthorized } from '../lib/AppError';
import type { TokenService } from '../services/tokenService';

const BEARER = 'Bearer ';

export function createRequireAuth(tokens: TokenService): RequestHandler {
  return (req, res, next) => {
    const header = req.headers.authorization;
    const userId = header?.startsWith(BEARER) ? tokens.verify(header.slice(BEARER.length)) : null;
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
