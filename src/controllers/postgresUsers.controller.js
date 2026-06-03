const { pool } = require('../config/postgres');
const { ApiError } = require('../middleware/errorHandler');
const { setCache, clearPostgresUsersCache } = require('../services/cache.service');

const nowUnix = () => Math.floor(Date.now() / 1000);

const validateId = (id) => {
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new ApiError(400, 'Invalid user id');
  }

  return numericId;
};

const validateUserInput = (body, isPatch = false) => {
  const errors = [];
  const data = {};

  if (!isPatch || Object.prototype.hasOwnProperty.call(body, 'first_name')) {
    if (!body.first_name || typeof body.first_name !== 'string' || !body.first_name.trim()) {
      errors.push({ field: 'first_name', message: 'first_name is required' });
    } else {
      data.first_name = body.first_name.trim();
    }
  }

  if (!isPatch || Object.prototype.hasOwnProperty.call(body, 'last_name')) {
    if (!body.last_name || typeof body.last_name !== 'string' || !body.last_name.trim()) {
      errors.push({ field: 'last_name', message: 'last_name is required' });
    } else {
      data.last_name = body.last_name.trim();
    }
  }

  if (!isPatch || Object.prototype.hasOwnProperty.call(body, 'age')) {
    const age = Number(body.age);

    if (!Number.isInteger(age) || age <= 0) {
      errors.push({ field: 'age', message: 'age must be a positive integer' });
    } else {
      data.age = age;
    }
  }

  if (isPatch && Object.keys(data).length === 0 && errors.length === 0) {
    errors.push({ field: 'body', message: 'At least one field must be provided' });
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Validation error', errors);
  }

  return data;
};

const createUser = async (req, res) => {
  const data = validateUserInput(req.body);
  const timestamp = nowUnix();

  const result = await pool.query(
    `INSERT INTO users (first_name, last_name, age, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [data.first_name, data.last_name, data.age, timestamp, timestamp],
  );

  await clearPostgresUsersCache();

  return res.status(201).json({
    data: result.rows[0],
  });
};

const getUsers = async (req, res) => {
  const result = await pool.query('SELECT * FROM users ORDER BY id ASC');
  const users = result.rows;

  await setCache(res.locals.cacheKey, users, res.locals.cacheTtl);

  return res.status(200).json({
    source: 'server',
    data: users,
  });
};

const getUserById = async (req, res) => {
  const id = validateId(req.params.id);
  const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);

  if (result.rows.length === 0) {
    throw new ApiError(404, 'PostgreSQL user not found');
  }

  const user = result.rows[0];
  await setCache(res.locals.cacheKey, user, res.locals.cacheTtl);

  return res.status(200).json({
    source: 'server',
    data: user,
  });
};

const updateUser = async (req, res) => {
  const id = validateId(req.params.id);
  const data = validateUserInput(req.body, true);
  const fields = [];
  const values = [];

  Object.entries(data).forEach(([key, value]) => {
    values.push(value);
    fields.push(`${key} = $${values.length}`);
  });

  values.push(nowUnix());
  fields.push(`updated_at = $${values.length}`);
  values.push(id);

  const result = await pool.query(
    `UPDATE users SET ${fields.join(', ')} WHERE id = $${values.length} RETURNING *`,
    values,
  );

  if (result.rows.length === 0) {
    throw new ApiError(404, 'PostgreSQL user not found');
  }

  await clearPostgresUsersCache();

  return res.status(200).json({
    data: result.rows[0],
  });
};

const deleteUser = async (req, res) => {
  const id = validateId(req.params.id);
  const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);

  if (result.rows.length === 0) {
    throw new ApiError(404, 'PostgreSQL user not found');
  }

  await clearPostgresUsersCache();

  return res.status(200).json({
    message: 'PostgreSQL user deleted',
    data: result.rows[0],
  });
};

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
};
