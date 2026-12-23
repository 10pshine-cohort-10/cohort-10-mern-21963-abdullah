import { expect } from 'chai';
import type { Pool } from 'mysql2/promise';
import { createUserRepository } from '../../src/repositories/userRepository';

const newUser = { email: 'ada@example.com', passwordHash: 'hash', displayName: 'Ada' };

function poolWith(execute: () => Promise<unknown>): Pool {
  return { execute } as unknown as Pool;
}

describe('userRepository', () => {
  it('returns the new user without the password hash', async () => {
    const repository = createUserRepository(poolWith(async () => [{ insertId: 5 }, []]));

    expect(await repository.create(newUser)).to.deep.equal({
      id: 5,
      email: newUser.email,
      displayName: 'Ada',
    });
  });

  it('reports a duplicate email as a conflict', async () => {
    const duplicate = Object.assign(new Error('duplicate'), { code: 'ER_DUP_ENTRY' });
    const repository = createUserRepository(poolWith(() => Promise.reject(duplicate)));

    const error = await repository.create(newUser).catch((err: unknown) => err);

    expect(error).to.include({ statusCode: 409, code: 'EMAIL_TAKEN' });
  });

  it('maps database columns to user fields', async () => {
    const row = { id: 1, email: newUser.email, password_hash: 'hash', display_name: 'Ada' };
    const repository = createUserRepository(poolWith(async () => [[row], []]));

    expect(await repository.findByEmail(newUser.email)).to.include({
      passwordHash: 'hash',
      displayName: 'Ada',
    });
  });

  it('returns null when no user matches', async () => {
    const repository = createUserRepository(poolWith(async () => [[], []]));

    expect(await repository.findById(99)).to.equal(null);
  });
});
