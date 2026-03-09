'use strict';

const AppError = require('../../../utils/app-error');
const authService = require('../services/auth.service');

const toOptionalBoolean = (value) => {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    if (value.toLowerCase() === 'true') {
      return true;
    }
    if (value.toLowerCase() === 'false') {
      return false;
    }
  }
  return undefined;
};

const register = async (req, res, next) => {
  try {
    const isPublicRegisterEnabled =
      process.env.ALLOW_PUBLIC_REGISTER === 'true' || process.env.NODE_ENV !== 'production';

    if (!isPublicRegisterEnabled) {
      throw new AppError('Public registration is disabled. Contact your administrator.', 403);
    }

    const user = await authService.register(req.body);
    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

const bootstrapAdmin = async (req, res, next) => {
  try {
    const user = await authService.bootstrapSuperAdmin({
      email: req.body.email,
      password: req.body.password,
      bootstrapSecret: req.headers['x-bootstrap-secret'],
    });

    return res.status(201).json({
      success: true,
      message: 'Super Admin bootstrapped successfully.',
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

const requestPasswordReset = async (req, res, next) => {
  try {
    const result = await authService.requestPasswordReset(req.body);
    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const result = await authService.resetPassword(req.body);
    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const payload = await authService.login(req.body);
    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: payload,
    });
  } catch (error) {
    return next(error);
  }
};

const login2FA = async (req, res, next) => {
  try {
    const payload = await authService.verifyLogin2FA({
      tempToken: req.body.temp_token,
      code: req.body.code,
    });
    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: payload,
    });
  } catch (error) {
    return next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const payload = await authService.refreshSession({
      refreshToken: req.body.refresh_token,
    });
    return res.status(200).json({
      success: true,
      message: 'Token refreshed successfully.',
      data: payload,
    });
  } catch (error) {
    return next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const result = await authService.logout({
      refreshToken: req.body.refresh_token,
    });
    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

const me = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user.id);
    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

const assignRole = async (req, res, next) => {
  try {
    const result = await authService.assignRole({
      userId: Number(req.body.user_id),
      roleName: req.body.role_name,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const users = await authService.listUsers({
      page: req.query.page,
      limit: req.query.limit,
      search: req.query.search,
      role: req.query.role,
      isActive: toOptionalBoolean(req.query.is_active),
    });
    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    return next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await authService.getUserById(Number(req.params.id));
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }
    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const result = await authService.deleteUser({
      actorUserId: req.user.id,
      targetUserId: Number(req.params.id),
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const result = await authService.updateUser({
      actorUserId: req.user.id,
      targetUserId: Number(req.params.id),
      email: req.body.email,
      password: req.body.password,
      isActive: req.body.is_active,
      forcePasswordChange: req.body.force_password_change,
      isLocked: req.body.is_locked,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

const setupTwoFactor = async (req, res, next) => {
  try {
    const result = await authService.setupTwoFactor({
      userId: req.user.id,
    });
    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

const enableTwoFactor = async (req, res, next) => {
  try {
    const result = await authService.enableTwoFactor({
      userId: req.user.id,
      code: req.body.code,
    });
    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

const disableTwoFactor = async (req, res, next) => {
  try {
    const result = await authService.disableTwoFactor({
      userId: req.user.id,
      code: req.body.code,
    });
    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

const createInvite = async (req, res, next) => {
  try {
    const result = await authService.createInvite({
      invitedByUserId: req.user.id,
      email: req.body.email,
      roleName: req.body.role_name,
    });
    return res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

const acceptInvite = async (req, res, next) => {
  try {
    const result = await authService.acceptInvite({
      inviteToken: req.body.invite_token,
      password: req.body.password,
    });
    return res.status(201).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

const listRoles = async (req, res, next) => {
  try {
    const roles = await authService.listRolesWithPermissions();
    return res.status(200).json({
      success: true,
      data: roles,
    });
  } catch (error) {
    return next(error);
  }
};

const createRole = async (req, res, next) => {
  try {
    const role = await authService.createRole(req.body);
    return res.status(201).json({
      success: true,
      message: 'Role created successfully.',
      data: role,
    });
  } catch (error) {
    return next(error);
  }
};

const createPermission = async (req, res, next) => {
  try {
    const permission = await authService.createPermission(req.body);
    return res.status(201).json({
      success: true,
      message: 'Permission created successfully.',
      data: permission,
    });
  } catch (error) {
    return next(error);
  }
};

const assignPermissionToRole = async (req, res, next) => {
  try {
    const result = await authService.assignPermissionToRole({
      roleName: req.body.role_name,
      permissionName: req.body.permission_name,
    });
    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  bootstrapAdmin,
  register,
  requestPasswordReset,
  resetPassword,
  login,
  login2FA,
  refresh,
  logout,
  me,
  assignRole,
  listRoles,
  createRole,
  createPermission,
  assignPermissionToRole,
  createInvite,
  acceptInvite,
  setupTwoFactor,
  enableTwoFactor,
  disableTwoFactor,
  listUsers,
  getUserById,
  deleteUser,
  updateUser,
};
