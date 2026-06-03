class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

const notFoundHandler = (req, res, next) => {
  next(new ApiError(404, `Route ${req.method} ${req.originalUrl} not found`));
};

const normalizeError = (error) => {
  if (error instanceof ApiError) {
    return error;
  }

  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    return new ApiError(400, 'Validation error', details);
  }

  if (error.name === 'CastError') {
    return new ApiError(400, 'Invalid identifier format');
  }

  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    return new ApiError(401, 'Invalid or expired token');
  }

  if (error.code === '23505' || error.code === 11000) {
    return new ApiError(409, 'Resource already exists');
  }

  if (error.type === 'entity.parse.failed') {
    return new ApiError(400, 'Invalid JSON body');
  }

  return new ApiError(error.statusCode || error.status || 500, error.message || 'Internal server error');
};

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const normalizedError = normalizeError(error);
  const statusCode = normalizedError.statusCode || 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  return res.status(statusCode).json({
    message: statusCode >= 500 ? 'Internal server error' : normalizedError.message,
    errors: normalizedError.details || undefined,
  });
};

module.exports = {
  ApiError,
  notFoundHandler,
  errorHandler,
};
