import 'dotenv/config';
import { createApp } from './app';
import { loadConfig } from './config';
import { logger } from './lib/logger';

const SHUTDOWN_TIMEOUT_MS = 10_000;

function start(): void {
  const config = loadConfig();
  const app = createApp();

  const server = app.listen(config.PORT, () => {
    logger.info({ port: config.PORT }, 'Server listening');
  });

  server.on('error', (err) => {
    logger.fatal({ err }, 'Failed to start server');
    process.exit(1);
  });

  const shutdown = (signal: NodeJS.Signals): void => {
    logger.info({ signal }, 'Shutting down server');
    const forceExit = setTimeout(() => {
      logger.error({ timeoutMs: SHUTDOWN_TIMEOUT_MS }, 'Shutdown timed out, forcing exit');
      server.closeAllConnections();
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);

    server.close(() => {
      clearTimeout(forceExit);
      process.exit(0);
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
