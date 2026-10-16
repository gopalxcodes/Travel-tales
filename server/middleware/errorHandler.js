/**
 * Centralized Error Handling Middleware for TravelTales Backend
 * Ensures standard JSON error structures across all endpoints
 */

export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const statusCode = err.status || err.statusCode || 500;
  const isDev = process.env.NODE_ENV === 'development';
  const isProd = process.env.NODE_ENV === 'production';

  console.error(`[Server Error] ${req.method} ${req.url} - ${err.message}`);
  if (isDev && err.stack) {
    console.error(err.stack);
  }

  // In production, mask internal server error messages to prevent exposing system details
  const clientMessage = (isProd && statusCode >= 500)
    ? 'Internal Server Error'
    : (err.message || 'Internal Server Error');

  res.status(statusCode).json({
    success: false,
    message: clientMessage,
    ...(isDev ? { stack: err.stack } : {})
  });
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} not found`
  });
}
