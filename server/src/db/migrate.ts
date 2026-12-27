import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Pool, RowDataPacket } from 'mysql2/promise';
import { logger } from '../lib/logger';

const MIGRATIONS_DIR = path.resolve(__dirname, '../../migrations');

interface AppliedMigration extends RowDataPacket {
  name: string;
}

export async function runMigrations(pool: Pool, directory = MIGRATIONS_DIR): Promise<string[]> {
  try {
    await pool.query(
      `CREATE TABLE IF NOT EXISTS schema_migrations (
        name VARCHAR(255) NOT NULL PRIMARY KEY,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`,
    );
    const [rows] = await pool.query<AppliedMigration[]>('SELECT name FROM schema_migrations');
    const applied = new Set(rows.map((row) => row.name));
    const files = (await readdir(directory))
      .filter((file) => file.endsWith('.sql'))
      .sort((a, b) => a.localeCompare(b));
    const pending = files.filter((file) => !applied.has(file));

    for (const file of pending) {
      const sql = await readFile(path.join(directory, file), 'utf8');
      await pool.query(sql);
      await pool.execute('INSERT INTO schema_migrations (name) VALUES (?)', [file]);
      logger.info({ migration: file }, 'Applied database migration');
    }

    return pending;
  } catch (err) {
    logger.error({ err }, 'Database migration failed');
    throw err;
  }
}
