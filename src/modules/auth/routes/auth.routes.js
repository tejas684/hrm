'use strict';

const express = require('express');

const authController = require('../controllers/auth.controller');
const {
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
} = require('../validators/auth.validator');
const authMiddleware = require('../../../middleware/auth.middleware');
const { requirePermission, requireRole } = require('../../../middleware/rbac.middleware');
const auditMiddleware = require('../../../middleware/audit.middleware');
const { authRateLimit, loginRateLimit } = require('../../../middleware/rate-limit.middleware');

const router = express.Router();

router.post('/bootstrap-admin', validateBootstrapAdmin, authController.bootstrapAdmin);
router.post('/register', authRateLimit, validateRegister, authController.register);
router.post('/login', loginRateLimit, validateLogin, authController.login);
router.post('/login/2fa', loginRateLimit, validateLogin2FA, authController.login2FA);
router.post('/refresh', authRateLimit, validateRefreshToken, authController.refresh);
router.post('/logout', authRateLimit, validateRefreshToken, authController.logout);
router.post('/forgot-password', authRateLimit, validateResetPasswordRequest, authController.requestPasswordReset);
router.post('/reset-password', authRateLimit, validateResetPassword, authController.resetPassword);
router.post('/invites/accept', authRateLimit, validateAcceptInvite, authController.acceptInvite);

router.get('/me', authMiddleware, authController.me);
router.post('/2fa/setup', authMiddleware, authController.setupTwoFactor);
router.post('/2fa/enable', authMiddleware, validate2FACode, authController.enableTwoFactor);
router.post('/2fa/disable', authMiddleware, validate2FACode, authController.disableTwoFactor);

router.post(
  '/assign-role',
  authMiddleware,
  requirePermission('ASSIGN_ROLE'),
  validateAssignRole,
  auditMiddleware('ASSIGN_ROLE', 'User', (req) => req.body.user_id),
  authController.assignRole
);

router.post(
  '/invites',
  authMiddleware,
  requirePermission('INVITE_USER'),
  validateCreateInvite,
  auditMiddleware('CREATE_INVITE', 'Invite', (req) => req.body.email),
  authController.createInvite
);

router.get(
  '/users',
  authMiddleware,
  requirePermission('VIEW_USERS'),
  auditMiddleware('LIST_USERS', 'User'),
  authController.listUsers
);
router.get(
  '/users/:id',
  authMiddleware,
  requirePermission('VIEW_USERS'),
  validateUserIdParam,
  authController.getUserById
);

router.get('/roles', authMiddleware, requirePermission('MANAGE_ROLES'), authController.listRoles);

router.post(
  '/roles',
  authMiddleware,
  requirePermission('MANAGE_ROLES'),
  validateCreateRole,
  auditMiddleware('CREATE_ROLE', 'Role', (req) => req.body.name),
  authController.createRole
);

router.post(
  '/permissions',
  authMiddleware,
  requirePermission('MANAGE_ROLES'),
  validateCreatePermission,
  auditMiddleware('CREATE_PERMISSION', 'Permission', (req) => req.body.name),
  authController.createPermission
);

router.post(
  '/roles/assign-permission',
  authMiddleware,
  requirePermission('MANAGE_ROLES'),
  validateAssignPermission,
  auditMiddleware('ASSIGN_PERMISSION_TO_ROLE', 'Role', (req) => req.body.role_name),
  authController.assignPermissionToRole
);

router.delete(
  '/users/:id',
  authMiddleware,
  requireRole('Super Admin'),
  validateUserIdParam,
  auditMiddleware('DELETE_USER', 'User', (req) => req.params.id),
  authController.deleteUser
);

router.patch(
  '/users/:id',
  authMiddleware,
  requireRole('Super Admin'),
  validateUserIdParam,
  validateUpdateUser,
  auditMiddleware('UPDATE_USER', 'User', (req) => req.params.id),
  authController.updateUser
);

module.exports = router;
