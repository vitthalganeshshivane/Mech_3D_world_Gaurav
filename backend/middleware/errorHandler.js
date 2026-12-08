const { sendError } = require('../utils/apiResponse');

function notFoundHandler(req, res) {
  return sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

function errorHandler(err, _req, res, _next) {
  if (res.headersSent) {
    return;
  }

  // Mongoose duplicate key
  if (err && err.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    const fieldName = fields[0] || 'field';
    return sendError(res, `A record with this ${fieldName} already exists.`, 409);
  }

  // Mongoose validation error
  if (err && err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return sendError(res, 'Validation failed.', 400, errors);
  }

  // Mongoose cast error (invalid ObjectId)
  if (err && err.name === 'CastError') {
    return sendError(res, `Invalid identifier for ${err.path || 'resource'}.`, 400);
  }

  // Multer file upload errors
  if (err && err.name === 'MulterError') {
    return sendError(res, `Upload error: ${err.message}`, 400);
  }

  const statusCode = err.statusCode || 500;
  const message = err.isOperational
    ? err.message
    : process.env.NODE_ENV === 'production'
    ? 'Internal server error.'
    : err.message || 'Internal server error.';

  if (statusCode >= 500) {
    console.error('[Error]', err);
  }

  return sendError(res, message, statusCode, err.errors || null);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
