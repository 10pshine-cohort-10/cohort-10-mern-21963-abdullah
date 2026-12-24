import type { Express } from 'express';
import { createApp } from '../src/app';
import { AppError } from '../src/lib/AppError';
import type { User, UserRepository, UserWithPassword } from '../src/repositories/userRepository';
import type { Note, NoteRepository } from '../src/repositories/noteRepository';
import { createAuthService } from '../src/services/authService';
import { createNoteService } from '../src/services/noteService';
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

export function createInMemoryNotes(): NoteRepository {
  const records = new Map<number, Note & { userId: number }>();
  let nextId = 1;
  const owned = (userId: number, noteId: number): (Note & { userId: number }) | undefined => {
    const record = records.get(noteId);
    return record?.userId === userId ? record : undefined;
  };
  const toNote = ({ userId: _userId, ...note }: Note & { userId: number }): Note => note;

  return {
    async create(userId, input) {
      const now = new Date();
      records.set(nextId, { ...input, id: nextId, userId, createdAt: now, updatedAt: now });
      return nextId++;
    },
    async listByUser(userId) {
      return [...records.values()].filter((record) => record.userId === userId).map(toNote);
    },
    async findById(userId, noteId) {
      const record = owned(userId, noteId);
      return record ? toNote(record) : null;
    },
    async update(userId, noteId, input) {
      const record = owned(userId, noteId);
      if (!record) {
        return false;
      }
      Object.assign(record, input, { updatedAt: new Date() });
      return true;
    },
    async remove(userId, noteId) {
      return owned(userId, noteId) ? records.delete(noteId) : false;
    },
  };
}

export function createTestApp(): Express {
  const authService = createAuthService(createInMemoryUsers(), tokenService);
  const noteService = createNoteService(createInMemoryNotes());
  return createApp({ authService, noteService, tokenService });
}
