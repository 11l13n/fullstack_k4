const express = require('express');
const { checkPostgresConnection } = require('../config/postgres');
const { checkMongoDBConnection } = require('../config/mongodb');
const { checkRedisConnection } = require('../config/redis');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.get(
  '/status',
  asyncHandler(async (req, res) => {
    const [postgres, mongodb, redis] = await Promise.all([
      checkPostgresConnection(),
      checkMongoDBConnection(),
      checkRedisConnection(),
    ]);

    return res.status(200).json({
      status: 'ok',
      serverId: process.env.SERVER_ID || 'local',
      postgres,
      mongodb,
      redis,
      uptime: Math.floor(process.uptime()),
    });
  }),
);

module.exports = router;
