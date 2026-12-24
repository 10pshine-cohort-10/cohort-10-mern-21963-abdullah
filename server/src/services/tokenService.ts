import jwt from 'jsonwebtoken';

const TOKEN_TTL_SECONDS = 60 * 60 * 8;
const ALGORITHM = 'HS256';

export interface TokenService {
  sign(userId: number): string;
  verify(token: string): number | null;
}

export function createTokenService(secret: string): TokenService {
  return {
    sign(userId: number): string {
      return jwt.sign({}, secret, {
        algorithm: ALGORITHM,
        expiresIn: TOKEN_TTL_SECONDS,
        subject: String(userId),
      });
    },

    verify(token: string): number | null {
      try {
        const payload = jwt.verify(token, secret, { algorithms: [ALGORITHM] });
        if (typeof payload === 'string') {
          return null;
        }
        const userId = Number(payload.sub);
        return Number.isInteger(userId) && userId > 0 ? userId : null;
      } catch {
        return null;
      }
    },
  };
}
