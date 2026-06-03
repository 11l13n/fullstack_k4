const mongoose = require('mongoose');
const MongoUser = require('../models/MongoUser');
const { ApiError } = require('../middleware/errorHandler');

const nowUnix = () => Math.floor(Date.now() / 1000);

const validateObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid MongoDB user id');
  }

  return id;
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

  const user = await MongoUser.create({
    ...data,
    created_at: timestamp,
    updated_at: timestamp,
  });

  return res.status(201).json({
    data: user,
  });
};

const getUsers = async (req, res) => {
  const users = await MongoUser.find().sort({ created_at: 1 });

  return res.status(200).json({
    data: users,
  });
};

const getUserById = async (req, res) => {
  const id = validateObjectId(req.params.id);
  const user = await MongoUser.findById(id);

  if (!user) {
    throw new ApiError(404, 'MongoDB user not found');
  }

  return res.status(200).json({
    data: user,
  });
};

const updateUser = async (req, res) => {
  const id = validateObjectId(req.params.id);
  const data = validateUserInput(req.body, true);
  const user = await MongoUser.findByIdAndUpdate(
    id,
    {
      ...data,
      updated_at: nowUnix(),
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!user) {
    throw new ApiError(404, 'MongoDB user not found');
  }

  return res.status(200).json({
    data: user,
  });
};

const deleteUser = async (req, res) => {
  const id = validateObjectId(req.params.id);
  const user = await MongoUser.findByIdAndDelete(id);

  if (!user) {
    throw new ApiError(404, 'MongoDB user not found');
  }

  return res.status(200).json({
    message: 'MongoDB user deleted',
    data: user,
  });
};

module.exports = {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
};
