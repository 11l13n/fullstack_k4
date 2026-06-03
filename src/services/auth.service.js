const bcrypt = require('bcrypt');
const AuthUser = require('../models/AuthUser');
const { ApiError } = require('../middleware/errorHandler');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('./token.service');

const roles = ['user', 'seller', 'admin'];

const nowUnix = () => Math.floor(Date.now() / 1000);

const validateRegisterInput = ({ username, password, role }) => {
  const errors = [];

  if (!username || typeof username !== 'string' || username.trim().length < 3) {
    errors.push({ field: 'username', message: 'Username must contain at least 3 characters' });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push({ field: 'password', message: 'Password must contain at least 6 characters' });
  }

  if (role && !roles.includes(role)) {
    errors.push({ field: 'role', message: 'Role must be one of: user, seller, admin' });
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Validation error', errors);
  }
};

const validateLoginInput = ({ username, password }) => {
  const errors = [];

  if (!username || typeof username !== 'string') {
    errors.push({ field: 'username', message: 'Username is required' });
  }

  if (!password || typeof password !== 'string') {
    errors.push({ field: 'password', message: 'Password is required' });
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Validation error', errors);
  }
};

const buildAuthResponse = (user) => ({
  accessToken: generateAccessToken(user),
  refreshToken: generateRefreshToken(user),
  user: user.toJSON(),
});

const register = async ({ username, password, role = 'user' }) => {
  validateRegisterInput({ username, password, role });

  const normalizedUsername = username.trim().toLowerCase();
  const existingUser = await AuthUser.findOne({ username: normalizedUsername });

  if (existingUser) {
    throw new ApiError(409, 'Username already exists');
  }

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 10);
  const passwordHash = await bcrypt.hash(password, saltRounds);
  const timestamp = nowUnix();

  const user = await AuthUser.create({
    username: normalizedUsername,
    passwordHash,
    role,
    blocked: false,
    created_at: timestamp,
    updated_at: timestamp,
  });

  return buildAuthResponse(user);
};

const login = async ({ username, password }) => {
  validateLoginInput({ username, password });

  const user = await AuthUser.findOne({ username: username.trim().toLowerCase() });

  if (!user) {
    throw new ApiError(401, 'Invalid username or password');
  }

  if (user.blocked) {
    throw new ApiError(403, 'User is blocked');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid username or password');
  }

  return buildAuthResponse(user);
};

const refresh = async (refreshToken) => {
  if (!refreshToken || typeof refreshToken !== 'string') {
    throw new ApiError(400, 'Refresh token is required');
  }

  const payload = verifyRefreshToken(refreshToken);
  const user = await AuthUser.findById(payload.sub);

  if (!user) {
    throw new ApiError(401, 'User from token was not found');
  }

  if (user.blocked) {
    throw new ApiError(403, 'User is blocked');
  }

  return buildAuthResponse(user);
};

module.exports = {
  register,
  login,
  refresh,
};
