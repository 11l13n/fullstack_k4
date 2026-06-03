const { redisClient } = require('../config/redis');

const isRedisReady = () => redisClient && redisClient.isReady;

const getCache = async (key) => {
  if (!isRedisReady()) {
    return null;
  }

  const value = await redisClient.get(key);

  if (!value) {
    return null;
  }

  return JSON.parse(value);
};

const setCache = async (key, value, ttlSeconds) => {
  if (!isRedisReady()) {
    return;
  }

  await redisClient.set(key, JSON.stringify(value), {
    EX: ttlSeconds,
  });
};

const deleteKeys = async (keys) => {
  if (!isRedisReady()) {
    return;
  }

  const filteredKeys = keys.filter(Boolean);

  if (filteredKeys.length > 0) {
    await redisClient.del(filteredKeys);
  }
};

const deleteByPattern = async (pattern) => {
  if (!isRedisReady()) {
    return;
  }

  const keys = [];

  for await (const key of redisClient.scanIterator({ MATCH: pattern, COUNT: 100 })) {
    if (Array.isArray(key)) {
      keys.push(...key);
    } else {
      keys.push(key);
    }
  }

  await deleteKeys(keys);
};

const clearPostgresUsersCache = async () => {
  await deleteKeys(['postgres:users:all']);
  await deleteByPattern('postgres:users:id:*');
};

const clearProductsCache = async () => {
  await deleteKeys(['products:all']);
  await deleteByPattern('products:id:*');
};

module.exports = {
  getCache,
  setCache,
  deleteKeys,
  deleteByPattern,
  clearPostgresUsersCache,
  clearProductsCache,
};
