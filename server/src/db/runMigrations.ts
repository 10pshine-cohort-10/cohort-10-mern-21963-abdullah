import 'dotenv/config';
import { loadConfig } from '../config';
import { logger } from '../lib/logger';
import { runMigrations } from './migrate';
import { createDbPool } from './pool';

async function main(): Promise<void> {
  try {
    const pool = createDbPool(loadConfig());
    try {
      await runMigrations(pool);
    } finally {
      await pool.end();
    }
  } catch (err) {
    logger.fatal({ err }, 'Could not migrate the database');
    process.exitCode = 1;
  }
}

void main();
