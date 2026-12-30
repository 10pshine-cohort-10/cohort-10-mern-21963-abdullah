import bcrypt from 'bcryptjs';
import { AppError, unauthorized } from '../lib/AppError';
import { logger } from '../lib/logger';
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
  const startSession = (user: User): Session => ({ token: tokens.sign(user.id), user });

  return {
    signUp: ({ email, password, displayName }) =>
      bcrypt
        .hash(password, HASH_ROUNDS)
        .then((passwordHash) => users.create({ email, passwordHash, displayName }))
        .then((user) => {
          logger.info({ userId: user.id }, 'User signed up');
          return startSession(user);
        }),

    logIn: ({ email, password }) =>
      users
        .findByEmail(email)
        .then((account) =>
          Promise.all([account, bcrypt.compare(password, account?.passwordHash ?? fallbackHash)]),
        )
        .then(([account, matches]) => {
          if (!account || !matches) {
            logger.warn({ userId: account?.id }, 'Failed login attempt');
            throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
          }
          const { id, displayName } = account;
          logger.info({ userId: id }, 'User logged in');
          return startSession({ id, email: account.email, displayName });
        }),

    getProfile: (userId) =>
      users.findById(userId).then((user) => {
        if (!user) {
          throw unauthorized();
        }
        return user;
      }),
  };
}
