/**
 * Centralized error handler middleware.
 */
function errorHandler(err, req, res, next) {
  console.error('API Error:', err);

  const statusCode = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    error: err.name || 'ServerError',
    message: message
  });
}

module.exports = errorHandler;
