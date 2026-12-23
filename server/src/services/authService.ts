import bcrypt from 'bcryptjs';
import { AppError } from '../lib/AppError';
import { logger } from '../lib/logger';
import { toAppError } from '../lib/toAppError';
import type { User, UserRepository } from '../repositories/userRepository';
import type { LogInInput, SignUpInput } from '../validation/authSchemas';
import type { TokenService } from './tokenService';

const HASH_ROUNDS = 12;

export interface Session {
  token: string;
  user: User;
}

export interface AuthService {
  signUp(input: SignUpInput): Promise<Session>;
  logIn(input: LogInInput): Promise<Session>;
  getProfile(userId: number): Promise<User>;
}

export function createAuthService(users: UserRepository, tokens: TokenService): AuthService {
  // Compared against when the email is unknown, so both failures take similar time
  const fallbackHash = bcrypt.hashSync('unknown-account-placeholder', HASH_ROUNDS);

  return {
    async signUp({ email, password, displayName }: SignUpInput): Promise<Session> {
      try {
        const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
        const user = await users.create({ email, passwordHash, displayName });
        logger.info({ userId: user.id }, 'User signed up');
        return { token: tokens.sign(user.id), user };
      } catch (err) {
        throw toAppError(err, 'SIGNUP_FAILED', 'Unable to create the account');
      }
    },

    async logIn({ email, password }: LogInInput): Promise<Session> {
      try {
        const account = await users.findByEmail(email);
        const matches = await bcrypt.compare(password, account?.passwordHash ?? fallbackHash);
        if (!account || !matches) {
          logger.warn({ userId: account?.id }, 'Failed login attempt');
          throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
        }
        logger.info({ userId: account.id }, 'User logged in');
        const user: User = {
          id: account.id,
          email: account.email,
          displayName: account.displayName,
        };
        return { token: tokens.sign(user.id), user };
      } catch (err) {
        throw toAppError(err, 'LOGIN_FAILED', 'Unable to log in');
      }
    },

    async getProfile(userId: number): Promise<User> {
      try {
        const user = await users.findById(userId);
        if (!user) {
          throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required');
        }
        return user;
      } catch (err) {
        throw toAppError(err, 'PROFILE_FAILED', 'Unable to load the profile');
      }
    },
  };
}
