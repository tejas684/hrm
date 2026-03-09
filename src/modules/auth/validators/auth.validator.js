'use strict';

const AppError = require('../../../utils/app-error');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateBootstrapAdmin = (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !emailRegex.test(String(email).trim())) {
      throw new AppError('Valid email is required.', 400);
    }

    if (!password || String(password).length < 8) {
      throw new AppError('Password must be at least 8 characters long.', 400);
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateRegister = (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !emailRegex.test(String(email).trim())) {
      throw new AppError('Valid email is required.', 400);
    }

    if (!password || String(password).length < 8) {
      throw new AppError('Password must be at least 8 characters long.', 400);
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateLogin = (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !emailRegex.test(String(email).trim())) {
      throw new AppError('Valid email is required.', 400);
    }

    if (!password) {
      throw new AppError('Password is required.', 400);
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateAssignRole = (req, res, next) => {
  try {
    const { user_id: userId, role_name: roleName } = req.body || {};

    if (!userId || Number.isNaN(Number(userId))) {
      throw new AppError('Valid user_id is required.', 400);
    }

    if (!roleName || typeof roleName !== 'string') {
      throw new AppError('role_name is required.', 400);
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateUserIdParam = (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    if (!req.params.id || Number.isNaN(userId) || userId <= 0) {
      throw new AppError('Valid user id is required in path.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateUpdateUser = (req, res, next) => {
  try {
    const {
      email,
      password,
      is_active: isActive,
      force_password_change: forcePasswordChange,
      is_locked: isLocked,
    } = req.body || {};
    const hasEmail = typeof email !== 'undefined';
    const hasPassword = typeof password !== 'undefined';
    const hasIsActive = typeof isActive !== 'undefined';
    const hasForcePasswordChange = typeof forcePasswordChange !== 'undefined';
    const hasIsLocked = typeof isLocked !== 'undefined';

    if (!hasEmail && !hasPassword && !hasIsActive && !hasForcePasswordChange && !hasIsLocked) {
      throw new AppError(
        'At least one field is required: email, password, is_active, force_password_change, is_locked.',
        400
      );
    }

    if (hasEmail && (!email || !emailRegex.test(String(email).trim()))) {
      throw new AppError('Valid email is required.', 400);
    }

    if (hasPassword && (!password || String(password).length < 8)) {
      throw new AppError('Password must be at least 8 characters long.', 400);
    }

    if (hasIsActive && typeof isActive !== 'boolean') {
      throw new AppError('is_active must be a boolean value.', 400);
    }

    if (hasForcePasswordChange && typeof forcePasswordChange !== 'boolean') {
      throw new AppError('force_password_change must be a boolean value.', 400);
    }

    if (hasIsLocked && typeof isLocked !== 'boolean') {
      throw new AppError('is_locked must be a boolean value.', 400);
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateRefreshToken = (req, res, next) => {
  try {
    if (!req.body || !req.body.refresh_token) {
      throw new AppError('refresh_token is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateResetPasswordRequest = (req, res, next) => {
  try {
    const { email } = req.body || {};
    if (!email || !emailRegex.test(String(email).trim())) {
      throw new AppError('Valid email is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateResetPassword = (req, res, next) => {
  try {
    const { token, password } = req.body || {};
    if (!token || typeof token !== 'string') {
      throw new AppError('Valid reset token is required.', 400);
    }
    if (!password || String(password).length < 8) {
      throw new AppError('Password must be at least 8 characters long.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validate2FACode = (req, res, next) => {
  try {
    const { code } = req.body || {};
    if (!code || String(code).trim().length < 6) {
      throw new AppError('Valid 2FA code is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateLogin2FA = (req, res, next) => {
  try {
    const { temp_token: tempToken, code } = req.body || {};
    if (!tempToken || typeof tempToken !== 'string') {
      throw new AppError('temp_token is required.', 400);
    }
    if (!code || String(code).trim().length < 6) {
      throw new AppError('Valid 2FA code is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateCreateInvite = (req, res, next) => {
  try {
    const { email, role_name: roleName } = req.body || {};
    if (!email || !emailRegex.test(String(email).trim())) {
      throw new AppError('Valid email is required.', 400);
    }
    if (!roleName || typeof roleName !== 'string') {
      throw new AppError('role_name is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateAcceptInvite = (req, res, next) => {
  try {
    const { invite_token: inviteToken, password } = req.body || {};
    if (!inviteToken || typeof inviteToken !== 'string') {
      throw new AppError('invite_token is required.', 400);
    }
    if (!password || String(password).length < 8) {
      throw new AppError('Password must be at least 8 characters long.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateCreateRole = (req, res, next) => {
  try {
    const { name } = req.body || {};
    if (!name || typeof name !== 'string' || !String(name).trim()) {
      throw new AppError('Role name is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateCreatePermission = (req, res, next) => {
  try {
    const { name } = req.body || {};
    if (!name || typeof name !== 'string' || !String(name).trim()) {
      throw new AppError('Permission name is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateAssignPermission = (req, res, next) => {
  try {
    const { role_name: roleName, permission_name: permissionName } = req.body || {};
    if (!roleName || typeof roleName !== 'string') {
      throw new AppError('role_name is required.', 400);
    }
    if (!permissionName || typeof permissionName !== 'string') {
      throw new AppError('permission_name is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  validateBootstrapAdmin,
  validateRegister,
  validateLogin,
  validateRefreshToken,
  validateResetPasswordRequest,
  validateResetPassword,
  validateLogin2FA,
  validate2FACode,
  validateCreateInvite,
  validateAcceptInvite,
  validateCreateRole,
  validateCreatePermission,
  validateAssignPermission,
  validateAssignRole,
  validateUserIdParam,
  validateUpdateUser,
};
