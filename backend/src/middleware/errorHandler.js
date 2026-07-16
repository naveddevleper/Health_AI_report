import logger from '../utils/logger.js';

export const errorHandler = (err, _req, res, _next) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(err.statusCode || 500).json({
    message: err.message || 'Internal server error',
  });
};
