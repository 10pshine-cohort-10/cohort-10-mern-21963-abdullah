import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { AppError, rethrowAs } from '../lib/AppError';

export interface User {
  id: number;
  email: string;
  displayName: string;
}

export interface UserWithPassword extends User {
  passwordHash: string;
}

interface NewUser {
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

const PUBLIC_COLUMNS = 'id, email, display_name';

const toUser = ({ id, email, display_name }: UserRow): User => ({
  id,
  email,
  displayName: display_name,
});

export function createUserRepository(pool: Pool): UserRepository {
  const findOne = (columns: string, key: 'id' | 'email', value: string | number) =>
    pool
      .execute<UserRow[]>(`SELECT ${columns} FROM users WHERE ${key} = ?`, [value])
      .then(([rows]) => rows[0])
      .catch(rethrowAs('USER_LOOKUP_FAILED', 'Unable to look up the account'));

  return {
    create: ({ email, passwordHash, displayName }) =>
      pool
        .execute<ResultSetHeader>(
          'INSERT INTO users (email, password_hash, display_name) VALUES (?, ?, ?)',
          [email, passwordHash, displayName],
        )
        .then(([{ insertId }]) => ({ id: insertId, email, displayName }))
        .catch((err: unknown) => {
          if (err instanceof Error && 'code' in err && err.code === 'ER_DUP_ENTRY') {
            throw new AppError(409, 'EMAIL_TAKEN', 'Email already registered');
          }
          return rethrowAs('USER_CREATE_FAILED', 'Unable to create the account')(err);
        }),

    findByEmail: (email) =>
      findOne(`${PUBLIC_COLUMNS}, password_hash`, 'email', email).then((row) =>
        row ? { ...toUser(row), passwordHash: row.password_hash } : null,
      ),

    findById: (id) => findOne(PUBLIC_COLUMNS, 'id', id).then((row) => (row ? toUser(row) : null)),
  };
}
