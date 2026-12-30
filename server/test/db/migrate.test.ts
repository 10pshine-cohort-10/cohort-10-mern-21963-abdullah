import { expect } from 'chai';
import type { Pool } from 'mysql2/promise';
import { runMigrations } from '../../src/db/migrate';

function fakePool(applied: string[], executed: string[], recorded: string[]): Pool {
  const pool = {
    query: async (sql: string): Promise<[unknown[], unknown[]]> => {
      if (sql.startsWith('SELECT name')) {
        return [applied.map((name) => ({ name })), []];
      }
      if (!sql.includes('CREATE TABLE IF NOT EXISTS schema_migrations')) {
        executed.push(sql);
      }
      return [[], []];
    },
    execute: async (_sql: string, params?: unknown[]): Promise<[unknown[], unknown[]]> => {
      const [name] = params ?? [];
      if (typeof name === 'string') {
        recorded.push(name);
      }
      return [[], []];
    },
  };
  return pool as unknown as Pool;
}

describe('runMigrations', () => {
  it('applies every migration in order on an empty database', async () => {
    const executed: string[] = [];
    const recorded: string[] = [];

    const result = await runMigrations(fakePool([], executed, recorded));

    expect(result).to.deep.equal(['001_create_users.sql', '002_create_notes.sql']);
    expect(executed).to.have.lengthOf(2);
    expect(executed[0]).to.include('CREATE TABLE users');
    expect(executed[1]).to.include('CREATE TABLE notes');
    expect(recorded).to.deep.equal(['001_create_users.sql', '002_create_notes.sql']);
  });

  it('skips migrations that were already applied', async () => {
    const executed: string[] = [];
    const recorded: string[] = [];

    const result = await runMigrations(fakePool(['001_create_users.sql'], executed, recorded));

    expect(result).to.deep.equal(['002_create_notes.sql']);
    expect(executed).to.have.lengthOf(1);
    expect(executed[0]).to.include('CREATE TABLE notes');
    expect(recorded).to.deep.equal(['002_create_notes.sql']);
  });

  it('does not execute or record an already-applied migration', async () => {
    const executed: string[] = [];
    const recorded: string[] = [];

    const result = await runMigrations(
      fakePool(['001_create_users.sql', '002_create_notes.sql'], executed, recorded),
    );

    expect(result).to.deep.equal([]);
    expect(executed).to.deep.equal([]);
    expect(recorded).to.deep.equal([]);
  });
});
