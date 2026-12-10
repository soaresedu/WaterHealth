import app from './app.js';
import { env } from './config/env.js';
import { getPool } from './config/database.js';
import { logger } from './config/logger.js';

const server = app.listen(env.port, () => {
  logger.info(`API em http://localhost:${env.port}`);
  try {
    getPool();
  } catch (e) {
    logger.error({ err: e }, 'Pool MySQL');
  }
});

const shutdown = (signal: string) => {
  logger.info({ signal }, 'Encerrando...');
  server.close(() => {
    getPool()
      .end()
      .catch(() => {});
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

