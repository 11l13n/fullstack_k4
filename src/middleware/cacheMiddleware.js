const { getCache } = require('../services/cache.service');

const cacheMiddleware = (keyBuilder, ttlSeconds) => async (req, res, next) => {
  try {
    const cacheKey = typeof keyBuilder === 'function' ? keyBuilder(req) : keyBuilder;
    const cachedData = await getCache(cacheKey);

    if (cachedData !== null) {
      return res.status(200).json({
        source: 'cache',
        data: cachedData,
      });
    }

    res.locals.cacheKey = cacheKey;
    res.locals.cacheTtl = ttlSeconds;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = cacheMiddleware;
