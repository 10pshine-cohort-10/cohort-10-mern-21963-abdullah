import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { AppError } from '../lib/AppError';
import { toAppError } from '../lib/toAppError';

export interface User {
  id: number;
  email: string;
  displayName: string;
}

export interface UserWithPassword extends User {
  passwordHash: string;
}

export interface NewUser {
  email: string;
  passwordHash: string;
  displayName: string;
}

export interface UserRepository {
  create(user: NewUser): Promise<User>;
  findByEmail(email: string): Promise<UserWithPassword | null>;
  findById(id: number): Promise<User | null>;
}

interface UserRow extends RowDataPacket {
  id: number;
  email: string;
  password_hash: string;
  display_name: string;
}

function isDuplicateEntry(err: unknown): boolean {
  return err instanceof Error && 'code' in err && err.code === 'ER_DUP_ENTRY';
}

export function createUserRepository(pool: Pool): UserRepository {
  return {
    async create({ email, passwordHash, displayName }: NewUser): Promise<User> {
      try {
        const [result] = await pool.execute<ResultSetHeader>(
          'INSERT INTO users (email, password_hash, display_name) VALUES (?, ?, ?)',
          [email, passwordHash, displayName],
        );
        return { id: result.insertId, email, displayName };
      } catch (err) {
        if (isDuplicateEntry(err)) {
          throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists');
        }
        throw toAppError(err, 'USER_CREATE_FAILED', 'Unable to create the account');
      }
    },

    async findByEmail(email: string): Promise<UserWithPassword | null> {
      try {
        const [rows] = await pool.execute<UserRow[]>(
          'SELECT id, email, password_hash, display_name FROM users WHERE email = ?',
          [email],
        );
        const row = rows[0];
        return row
          ? {
              id: row.id,
              email: row.email,
              displayName: row.display_name,
              passwordHash: row.password_hash,
            }
          : null;
      } catch (err) {
        throw toAppError(err, 'USER_LOOKUP_FAILED', 'Unable to look up the account');
      }
    },

    async findById(id: number): Promise<User | null> {
      try {
        const [rows] = await pool.execute<UserRow[]>(
          'SELECT id, email, display_name FROM users WHERE id = ?',
          [id],
        );
        const row = rows[0];
        return row ? { id: row.id, email: row.email, displayName: row.display_name } : null;
      } catch (err) {
        throw toAppError(err, 'USER_LOOKUP_FAILED', 'Unable to look up the account');
      }
    },
  };
}
