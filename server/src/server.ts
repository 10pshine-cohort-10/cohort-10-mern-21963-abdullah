import 'dotenv/config';
import { createApp } from './app';
import { loadConfig } from './config';
import { createDbPool } from './db/pool';
import { logger } from './lib/logger';
import { createNoteRepository } from './repositories/noteRepository';
import { createUserRepository } from './repositories/userRepository';
import { createAuthService } from './services/authService';
import { createNoteService } from './services/noteService';
import { createTokenService } from './services/tokenService';

function start(): void {
  const config = loadConfig();
  const pool = createDbPool(config);
  const tokenService = createTokenService(config.JWT_SECRET);
  const authService = createAuthService(createUserRepository(pool), tokenService);
  const noteService = createNoteService(createNoteRepository(pool));
  const app = createApp({ authService, noteService, tokenService });

  const server = app.listen(config.PORT, () => {
    logger.info({ port: config.PORT }, 'Server listening');
  });

  const shutdown = (signal: NodeJS.Signals): void => {
    logger.info({ signal }, 'Shutting down server');
    server.close(() => {
      pool
        .end()
        .catch((err: unknown) => logger.error({ err }, 'Failed to close the database pool'))
        .finally(() => process.exit(0));
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

process.on('unhandledRejection', (reason) => {
  logger.error({ err: reason }, 'Unhandled promise rejection');
});

try {
  start();
} catch (err) {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
}
