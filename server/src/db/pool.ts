import { createPool, type Pool } from 'mysql2/promise';
import type { AppConfig } from '../config';

export function createDbPool(config: AppConfig): Pool {
  return createPool({
    host: config.DB_HOST,
    port: config.DB_PORT,
    user: config.DB_USER,
    password: config.DB_PASSWORD,
    database: config.DB_NAME,
    connectionLimit: 10,
    charset: 'utf8mb4',
  });
}
