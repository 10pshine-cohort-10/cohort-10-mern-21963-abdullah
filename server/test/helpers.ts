import type { Express } from 'express';
import { createApp } from '../src/app';
import { AppError } from '../src/lib/AppError';
import type { User, UserRepository, UserWithPassword } from '../src/repositories/userRepository';
import { createAuthService } from '../src/services/authService';
import { createTokenService } from '../src/services/tokenService';

export const tokenService = createTokenService('test-secret-test-secret-test-secret');

export function createInMemoryUsers(): UserRepository {
  const accounts: UserWithPassword[] = [];
  const toUser = ({ id, email, displayName }: UserWithPassword): User => ({
    id,
    email,
    displayName,
  });

  return {
    async create(user) {
      if (accounts.some((account) => account.email === user.email)) {
        throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists');
      }
      const account = { id: accounts.length + 1, ...user };
      accounts.push(account);
      return toUser(account);
    },
    async findByEmail(email) {
      return accounts.find((account) => account.email === email) ?? null;
    },
    async findById(id) {
      const account = accounts.find((candidate) => candidate.id === id);
      return account ? toUser(account) : null;
    },
  };
}

export function createTestApp(): Express {
  const authService = createAuthService(createInMemoryUsers(), tokenService);
  return createApp({ authService, tokenService });
}
