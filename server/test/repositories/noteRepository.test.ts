import { expect } from 'chai';
import type { Pool } from 'mysql2/promise';
import { AppError } from '../../src/lib/AppError';
import { createNoteRepository } from '../../src/repositories/noteRepository';

function poolReturning(execute: (sql: string, values: unknown[]) => Promise<unknown>): Pool {
  return { execute } as unknown as Pool;
}

describe('noteRepository', () => {
  it('scopes deletes to the owner', async () => {
    let received: unknown[] = [];
    const repository = createNoteRepository(
      poolReturning(async (_sql, values) => {
        received = values;
        return [{ affectedRows: 0 }, []];
      }),
    );

    expect(await repository.remove(7, 3)).to.equal(false);
    expect(received).to.deep.equal([3, 7]);
  });

  it('wraps database failures in an AppError', async () => {
    const repository = createNoteRepository(
      poolReturning(async () => {
        throw new Error('connection lost');
      }),
    );

    try {
      await repository.listByUser(1);
      expect.fail('expected listByUser to reject');
    } catch (err) {
      expect(err).to.be.instanceOf(AppError);
      expect((err as AppError).code).to.equal('NOTE_LIST_FAILED');
    }
  });
});
