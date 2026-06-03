const mongoose = require('mongoose');
const Product = require('../models/Product');
const { ApiError } = require('../middleware/errorHandler');
const { setCache, clearProductsCache } = require('../services/cache.service');

const nowUnix = () => Math.floor(Date.now() / 1000);

const validateObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid product id');
  }

  return id;
};

const validateProductInput = (body, isPatch = false) => {
  const errors = [];
  const data = {};

  if (!isPatch || Object.prototype.hasOwnProperty.call(body, 'name')) {
    if (!body.name || typeof body.name !== 'string' || !body.name.trim()) {
      errors.push({ field: 'name', message: 'name is required' });
    } else {
      data.name = body.name.trim();
    }
  }

  if (!isPatch || Object.prototype.hasOwnProperty.call(body, 'price')) {
    const price = Number(body.price);

    if (!Number.isFinite(price) || price <= 0) {
      errors.push({ field: 'price', message: 'price must be a positive number' });
    } else {
      data.price = price;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, 'description')) {
    if (typeof body.description !== 'string') {
      errors.push({ field: 'description', message: 'description must be a string' });
    } else {
      data.description = body.description.trim();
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

const createProduct = async (req, res) => {
  const data = validateProductInput(req.body);
  const timestamp = nowUnix();

  const product = await Product.create({
    ...data,
    created_at: timestamp,
    updated_at: timestamp,
  });

  await clearProductsCache();

  return res.status(201).json({
    data: product,
  });
};

const getProducts = async (req, res) => {
  const products = await Product.find().sort({ created_at: 1 });

  await setCache(res.locals.cacheKey, products, res.locals.cacheTtl);

  return res.status(200).json({
    source: 'server',
    data: products,
  });
};

const getProductById = async (req, res) => {
  const id = validateObjectId(req.params.id);
  const product = await Product.findById(id);

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  await setCache(res.locals.cacheKey, product, res.locals.cacheTtl);

  return res.status(200).json({
    source: 'server',
    data: product,
  });
};

const updateProduct = async (req, res) => {
  const id = validateObjectId(req.params.id);
  const data = validateProductInput(req.body, true);
  const product = await Product.findByIdAndUpdate(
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

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  await clearProductsCache();

  return res.status(200).json({
    data: product,
  });
};

const deleteProduct = async (req, res) => {
  const id = validateObjectId(req.params.id);
  const product = await Product.findByIdAndDelete(id);

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  await clearProductsCache();

  return res.status(200).json({
    message: 'Product deleted',
    data: product,
  });
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
