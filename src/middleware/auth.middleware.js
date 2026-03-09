'use strict';

const jwt = require('jsonwebtoken');

const AppError = require('../utils/app-error');
const authService = require('../modules/auth/services/auth.service');

const authMiddleware = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header) {
      throw new AppError('Authorization header is required.', 401);
    }

    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new AppError('Invalid authorization format. Use Bearer token.', 401);
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const authContext = await authService.getAuthContext(payload.sub);

    if (!authContext.is_active) {
      throw new AppError('User account is inactive.', 403);
    }

    req.user = authContext;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new AppError('Invalid or expired token.', 401));
    }
    return next(error);
  }
};

module.exports = authMiddleware;
