import app from './app.js';
import config from './config/index.js';
import { testConnection } from './config/db.js';
import logger from './utils/logger.js';

async function start() {
  try {
    await testConnection();
    app.listen(config.port, () => {
      logger.info(`API listening on http://localhost:${config.port}`);
    });
  } catch (err) {
    logger.error(`Startup failed: ${err.message}`);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled rejection: ${reason}`);
});
process.on('uncaughtException', (err) => {
  logger.error(`Uncaught exception: ${err.stack || err.message}`);
});

start();
