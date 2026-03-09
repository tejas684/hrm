'use strict';

const AppError = require('../utils/app-error');

const requirePermission = (requiredPermission) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AppError('Unauthorized.', 401);
      }

      const userPermissions = req.user.permissions || [];
      if (!userPermissions.includes(requiredPermission)) {
        throw new AppError('Forbidden: insufficient permissions.', 403);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

const requireRole = (requiredRole) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AppError('Unauthorized.', 401);
      }

      const userRoles = req.user.roles || [];
      if (!userRoles.includes(requiredRole)) {
        throw new AppError('Forbidden: insufficient role.', 403);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  requirePermission,
  requireRole,
};
