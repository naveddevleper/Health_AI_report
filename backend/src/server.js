import app from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { connectRedis } from './config/redis.js';
import logger from './utils/logger.js';

const port = env.port;

async function startServer() {
  await prisma.$connect();
  await connectRedis();
  app.listen(port, '0.0.0.0', () => {
    logger.info(`API listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((error) => {
  logger.error('Failed to start server', error);
  process.exit(1);
});
