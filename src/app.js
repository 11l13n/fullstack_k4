const express = require('express');
const authRoutes = require('./routes/auth.routes');
const postgresUsersRoutes = require('./routes/postgresUsers.routes');
const mongoUsersRoutes = require('./routes/mongoUsers.routes');
const productsRoutes = require('./routes/products.routes');
const statusRoutes = require('./routes/status.routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use((req, res, next) => {
  const originalJson = res.json.bind(res);

  res.json = (payload) => {
    const serverId = process.env.SERVER_ID || 'local';

    if (payload && typeof payload === 'object' && !Buffer.isBuffer(payload)) {
      if (Array.isArray(payload)) {
        return originalJson({
          serverId,
          data: payload,
        });
      }

      if (!Object.prototype.hasOwnProperty.call(payload, 'serverId')) {
        if (Object.prototype.hasOwnProperty.call(payload, 'source')) {
          const { source, ...rest } = payload;
          return originalJson({
            source,
            serverId,
            ...rest,
          });
        }

        return originalJson({
          serverId,
          ...payload,
        });
      }
    }

    return originalJson(payload);
  };

  return next();
});

app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'fullstack-backend-infrastructure-practice API',
  });
});

app.use('/', statusRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', postgresUsersRoutes);
app.use('/api/mongo/users', mongoUsersRoutes);
app.use('/api/products', productsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
