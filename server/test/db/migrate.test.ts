import { expect } from 'chai';
import type { Pool } from 'mysql2/promise';
import { runMigrations } from '../../src/db/migrate';

function fakePool(applied: string[], executed: string[]): Pool {
  const pool = {
    query: async (sql: string): Promise<[unknown[], unknown[]]> => {
      if (sql.startsWith('SELECT name')) {
        return [applied.map((name) => ({ name })), []];
      }
      executed.push(sql);
      return [[], []];
    },
    execute: async (): Promise<[unknown[], unknown[]]> => [[], []],
  };
  return pool as unknown as Pool;
}

describe('runMigrations', () => {
  it('applies every migration in order on an empty database', async () => {
    const result = await runMigrations(fakePool([], []));

    expect(result).to.deep.equal(['001_create_users.sql', '002_create_notes.sql']);
  });

  it('skips migrations that were already applied', async () => {
    const result = await runMigrations(fakePool(['001_create_users.sql'], []));

    expect(result).to.deep.equal(['002_create_notes.sql']);
  });
});
