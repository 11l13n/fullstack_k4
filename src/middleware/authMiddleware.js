const AuthUser = require('../models/AuthUser');
const { ApiError } = require('./errorHandler');
const { verifyAccessToken } = require('../services/token.service');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Authorization token is required');
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyAccessToken(token);
    const user = await AuthUser.findById(payload.sub).select('-passwordHash');

    if (!user) {
      throw new ApiError(401, 'User from token was not found');
    }

    if (user.blocked) {
      throw new ApiError(403, 'User is blocked');
    }

    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      blocked: user.blocked,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };

    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = authMiddleware;
