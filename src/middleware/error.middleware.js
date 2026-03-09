'use strict';

const AppError = require('../utils/app-error');

const notFoundHandler = (req, res, next) => {
  try {
    next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
  } catch (error) {
    next(error);
  }
};

const errorHandler = (err, req, res, next) => {
  try {
    const statusCode = err.statusCode || 500;
    const isOperational = Boolean(err.isOperational);
    const message = isOperational ? err.message : 'Internal server error.';

    if (!isOperational) {
      // eslint-disable-next-line no-console
      console.error(err);
    }

    return res.status(statusCode).json({
      success: false,
      message,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
