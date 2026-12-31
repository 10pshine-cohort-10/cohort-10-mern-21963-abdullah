import { expect } from 'chai';
import type { Pool } from 'mysql2/promise';
import { AppError } from '../../src/lib/AppError';
import {
  createNoteRepository,
  MAX_BYTES_PER_USER,
  MAX_NOTES_PER_USER,
} from '../../src/repositories/noteRepository';

function poolReturning(execute: (sql: string, values: unknown[]) => Promise<unknown>): Pool {
  return { execute } as unknown as Pool;
}

interface Usage {
  notes: number;
  bytes: string;
}

function transactionalPool(usage: Usage, log: string[]): Pool {
  const row = { id: 3, title: 'New', content: 'x', created_at: null, updated_at: null };
  const connection = {
    beginTransaction: async () => log.push('begin'),
    commit: async () => log.push('commit'),
    rollback: async () => log.push('rollback'),
    release: () => log.push('release'),
    execute: async (sql: string) => {
      const verb = sql.trim().split(' ')[0];
      log.push(verb);
      if (sql.includes('COUNT(*)')) {
        return [[usage], []];
      }
      return verb === 'SELECT' ? [[row], []] : [{ insertId: 3 }, []];
    },
  };
  return { getConnection: async () => connection } as unknown as Pool;
}

async function rejectionCode(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (err) {
    return (err as AppError).code;
  }
  return 'resolved';
}

describe('noteRepository', () => {
  it('reads an updated note back inside the same transaction', async () => {
    const log: string[] = [];
    const repository = createNoteRepository(transactionalPool({ notes: 1, bytes: '1' }, log));

    const note = await repository.update(1, 3, { title: 'New', content: 'x' });

    expect(note?.title).to.equal('New');
    expect(log.slice(-4)).to.deep.equal(['UPDATE', 'SELECT', 'commit', 'release']);
  });

  it('refuses a new note once the note limit is reached', async () => {
    const log: string[] = [];
    const usage = { notes: MAX_NOTES_PER_USER, bytes: '0' };
    const repository = createNoteRepository(transactionalPool(usage, log));

    const code = await rejectionCode(repository.create(1, { title: 'A', content: '' }));

    expect(code).to.equal('NOTE_LIMIT_REACHED');
    expect(log).to.not.include('INSERT');
    expect(log.slice(-2)).to.deep.equal(['rollback', 'release']);
  });

  it('refuses content that would exceed the storage limit', async () => {
    const log: string[] = [];
    const usage = { notes: 1, bytes: String(MAX_BYTES_PER_USER) };
    const repository = createNoteRepository(transactionalPool(usage, log));

    const code = await rejectionCode(repository.update(1, 3, { title: 'A', content: 'x' }));

    expect(code).to.equal('NOTE_LIMIT_REACHED');
    expect(log).to.not.include('UPDATE');
  });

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
