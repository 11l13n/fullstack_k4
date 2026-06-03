require('dotenv').config();

const app = require('./app');
const { pool } = require('./config/postgres');
const { connectMongoDB } = require('./config/mongodb');
const { connectRedis, redisClient } = require('./config/redis');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const SERVER_ID = process.env.SERVER_ID || 'local';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const waitForService = async (serviceName, connectFn, retries = 20, delayMs = 3000) => {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await connectFn();
      console.log(`${serviceName} is ready`);
      return;
    } catch (error) {
      console.log(`${serviceName} is not ready yet (${attempt}/${retries}): ${error.message}`);

      if (attempt === retries) {
        throw error;
      }

      await delay(delayMs);
    }
  }
};

const start = async () => {
  await waitForService('PostgreSQL', () => pool.query('SELECT 1'));
  await waitForService('MongoDB', connectMongoDB);
  await waitForService('Redis', connectRedis);

  const server = app.listen(PORT, HOST, () => {
    console.log(`Server ${SERVER_ID} is listening on http://${HOST}:${PORT}`);
  });

  const shutdown = async () => {
    console.log('Shutting down server...');

    server.close(async () => {
      await pool.end();

      if (redisClient.isOpen) {
        await redisClient.quit();
      }

      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
