const { createClient } = require('redis');

const redisClient = createClient({
  url: process.env.REDIS_URL,
});

redisClient.on('error', (error) => {
  console.error('Redis client error:', error.message);
});

const connectRedis = async () => {
  if (!process.env.REDIS_URL) {
    throw new Error('REDIS_URL is not configured');
  }

  if (!redisClient.isOpen) {
    await redisClient.connect();
  }

  return redisClient;
};

const checkRedisConnection = async () => {
  try {
    if (!redisClient.isReady) {
      return 'disconnected';
    }

    await redisClient.ping();
    return 'connected';
  } catch (error) {
    return 'disconnected';
  }
};

module.exports = {
  redisClient,
  connectRedis,
  checkRedisConnection,
};
