'use strict';

const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const speakeasy = require('speakeasy');
const { Op } = require('sequelize');

const AppError = require('../../../utils/app-error');
const {
  sequelize,
  User,
  Role,
  Permission,
  UserRole,
  RefreshToken,
  PasswordResetToken,
  UserInvite,
} = require('../models');

const SALT_ROUNDS = 10;
const ACCESS_TOKEN_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
const REFRESH_TOKEN_EXPIRES_DAYS = Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS || 7);
const RESET_TOKEN_EXPIRES_MINUTES = Number(process.env.RESET_TOKEN_EXPIRES_MINUTES || 30);
const INVITE_TOKEN_EXPIRES_HOURS = Number(process.env.INVITE_TOKEN_EXPIRES_HOURS || 48);
const MAX_FAILED_LOGIN_ATTEMPTS = Number(process.env.MAX_FAILED_LOGIN_ATTEMPTS || 5);

const DEFAULT_ROLES = [
  { name: 'Super Admin', description: 'Full system access' },
  { name: 'HR', description: 'Human resources operations access' },
  { name: 'Manager', description: 'Team and approval operations access' },
  { name: 'Employee', description: 'Self-service access' },
];
const DEFAULT_PERMISSIONS = [
  { name: 'CREATE_EMPLOYEE', description: 'Can create employee records' },
  { name: 'VIEW_EMPLOYEE', description: 'Can view employee records' },
  { name: 'UPDATE_EMPLOYEE', description: 'Can update employee records' },
  { name: 'MANAGE_EMPLOYEE_STATUS', description: 'Can manage employee status changes' },
  { name: 'VIEW_ORG_STRUCTURE', description: 'Can view org structure masters' },
  { name: 'MANAGE_ORG_STRUCTURE', description: 'Can manage org structure masters' },
  { name: 'VIEW_EMPLOYEE_DOCUMENT', description: 'Can view employee documents' },
  { name: 'MANAGE_EMPLOYEE_DOCUMENT', description: 'Can manage employee documents' },
  { name: 'RUN_PAYROLL', description: 'Can run payroll processes' },
  { name: 'APPROVE_LEAVE', description: 'Can approve leave requests' },
  { name: 'ASSIGN_ROLE', description: 'Can assign roles to users' },
  { name: 'VIEW_USERS', description: 'Can view user list' },
  { name: 'INVITE_USER', description: 'Can invite users to platform' },
  { name: 'MANAGE_ROLES', description: 'Can manage roles and permissions' },
];

const createTransporter = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_PORT || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

let etherealTransporterPromise = null;
const getEtherealTransporter = async () => {
  if (etherealTransporterPromise) return etherealTransporterPromise;
  etherealTransporterPromise = (async () => {
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
  })();
  return etherealTransporterPromise;
};

const sendEmailOrLog = async ({ to, subject, text }) => {
  const transporter = createTransporter();
  if (transporter) {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
    });
    return info;
  }

  if (process.env.NODE_ENV === 'development' && process.env.ALLOW_ETHEREAL_EMAIL_FALLBACK === 'true') {
    const devTransporter = await getEtherealTransporter();
    const info = await devTransporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@hrm.local',
      to,
      subject,
      text,
    });
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      // eslint-disable-next-line no-console
      console.log(`[DEV EMAIL] Invite sent to ${to}. Preview (open in browser): ${previewUrl}`);
    }
    return info;
  }

  throw new AppError(
    'Email service is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS to send invite emails.',
    500
  );
};


const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const generateRandomToken = () => crypto.randomBytes(32).toString('hex');

const accessTokenPayload = (user) => ({
  sub: user.id,
  email: user.email,
});

const issueAccessToken = (user) =>
  jwt.sign(accessTokenPayload(user), process.env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
  });

const issueRefreshToken = async (user, transaction) => {
  const refreshToken = jwt.sign(
    {
      sub: user.id,
      type: 'refresh',
      jti: crypto.randomUUID(),
    },
    process.env.JWT_SECRET,
    { expiresIn: `${REFRESH_TOKEN_EXPIRES_DAYS}d` }
  );

  await RefreshToken.create(
    {
      user_id: user.id,
      token_hash: hashToken(refreshToken),
      expires_at: new Date(Date.now() + REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000),
    },
    transaction ? { transaction } : undefined
  );

  return refreshToken;
};

const buildLoginResponse = async (user, transaction) => {
  const accessToken = issueAccessToken(user);
  const refreshToken = await issueRefreshToken(user, transaction);
  return {
    token: accessToken,
    refresh_token: refreshToken,
    force_password_change: user.force_password_change,
  };
};

const ensureDefaultRbacData = async (transaction) => {
  const roleMap = {};
  for (const role of DEFAULT_ROLES) {
    const [roleInstance] = await Role.findOrCreate({
      where: { name: role.name },
      defaults: role,
      transaction,
    });
    roleMap[role.name] = roleInstance;
  }

  const permissionMap = {};
  for (const permission of DEFAULT_PERMISSIONS) {
    const [permissionInstance] = await Permission.findOrCreate({
      where: { name: permission.name },
      defaults: permission,
      transaction,
    });
    permissionMap[permission.name] = permissionInstance;
  }

  const mappings = [
    ...Object.keys(permissionMap).map((permissionName) => ({
      roleName: 'Super Admin',
      permissionName,
    })),
    { roleName: 'HR', permissionName: 'CREATE_EMPLOYEE' },
    { roleName: 'HR', permissionName: 'VIEW_EMPLOYEE' },
    { roleName: 'HR', permissionName: 'UPDATE_EMPLOYEE' },
    { roleName: 'HR', permissionName: 'MANAGE_EMPLOYEE_STATUS' },
    { roleName: 'HR', permissionName: 'VIEW_ORG_STRUCTURE' },
    { roleName: 'HR', permissionName: 'MANAGE_ORG_STRUCTURE' },
    { roleName: 'HR', permissionName: 'VIEW_EMPLOYEE_DOCUMENT' },
    { roleName: 'HR', permissionName: 'MANAGE_EMPLOYEE_DOCUMENT' },
    { roleName: 'HR', permissionName: 'RUN_PAYROLL' },
    { roleName: 'HR', permissionName: 'VIEW_USERS' },
    { roleName: 'HR', permissionName: 'INVITE_USER' },
    { roleName: 'Manager', permissionName: 'APPROVE_LEAVE' },
  ];

  for (const mapping of mappings) {
    await roleMap[mapping.roleName].addPermission(permissionMap[mapping.permissionName], { transaction });
  }
};

const publicUserResponse = (userInstance) => ({
  id: userInstance.id,
  email: userInstance.email,
  is_active: userInstance.is_active,
  last_login: userInstance.last_login,
  created_at: userInstance.created_at,
  updated_at: userInstance.updated_at,
});

const getUserWithRolesAndPermissions = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'email', 'is_active', 'last_login', 'created_at', 'updated_at'],
    include: [
      {
        model: Role,
        as: 'roles',
        attributes: ['id', 'name', 'description'],
        through: { attributes: [] },
        include: [
          {
            model: Permission,
            as: 'permissions',
            attributes: ['id', 'name', 'description'],
            through: { attributes: [] },
          },
        ],
      },
    ],
  });

  return user;
};

const flattenPermissionNames = (user) => {
  const names = new Set();
  for (const role of user.roles || []) {
    for (const permission of role.permissions || []) {
      names.add(permission.name);
    }
  }
  return Array.from(names);
};

const createUserWithRole = async ({ email, password, roleName, transaction }) => {
  const normalizedEmail = String(email).trim().toLowerCase();
  const existingUser = await User.scope('withPassword').findOne({
    where: { email: normalizedEmail },
    transaction,
  });

  if (existingUser) {
    throw new AppError('Email is already in use.', 409);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.scope('withPassword').create(
    {
      email: normalizedEmail,
      password: hashedPassword,
    },
    { transaction }
  );

  const defaultRole = await Role.findOne({
    where: { name: roleName },
    transaction,
  });

  if (!defaultRole) {
    throw new AppError(`Default ${roleName} role is not configured.`, 500);
  }

  await UserRole.create(
    {
      user_id: user.id,
      role_id: defaultRole.id,
    },
    { transaction }
  );

  return user;
};

const createUserWithRoleId = async ({ email, password, roleId, transaction }) => {
  const normalizedEmail = String(email).trim().toLowerCase();
  const existingUser = await User.scope('withPassword').findOne({
    where: { email: normalizedEmail },
    transaction,
  });

  if (existingUser) {
    throw new AppError('Email is already in use.', 409);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.scope('withPassword').create(
    {
      email: normalizedEmail,
      password: hashedPassword,
    },
    { transaction }
  );

  await UserRole.create(
    {
      user_id: user.id,
      role_id: roleId,
    },
    { transaction }
  );

  return user;
};

const register = async ({ email, password }) => {
  const transaction = await sequelize.transaction();
  try {
    await ensureDefaultRbacData(transaction);
    const user = await createUserWithRole({
      email,
      password,
      roleName: 'Employee',
      transaction,
    });

    await transaction.commit();
    return publicUserResponse(user);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const login = async ({ email, password }) => {
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.scope('withPassword').findOne({
    where: { email: normalizedEmail },
  });

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.is_active) {
    throw new AppError('User account is inactive.', 403);
  }

  if (user.is_locked) {
    throw new AppError('User account is locked.', 403);
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    user.failed_login_attempts = Number(user.failed_login_attempts || 0) + 1;
    if (user.failed_login_attempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
      user.is_locked = true;
      user.locked_at = new Date();
    }
    await user.save();
    throw new AppError('Invalid email or password.', 401);
  }

  user.failed_login_attempts = 0;
  user.is_locked = false;
  user.locked_at = null;
  user.last_login = new Date();
  await user.save();

  if (user.two_factor_enabled) {
    const tempToken = jwt.sign(
      { sub: user.id, type: '2fa' },
      process.env.JWT_SECRET,
      { expiresIn: '10m' }
    );
    return {
      requires_2fa: true,
      temp_token: tempToken,
      force_password_change: user.force_password_change,
    };
  }

  const payload = await buildLoginResponse(user);

  return {
    ...payload,
    requires_2fa: false,
  };
};

const verifyLogin2FA = async ({ tempToken, code }) => {
  let payload;
  try {
    payload = jwt.verify(tempToken, process.env.JWT_SECRET);
  } catch (error) {
    throw new AppError('Invalid or expired 2FA token.', 401);
  }

  if (!payload || payload.type !== '2fa' || !payload.sub) {
    throw new AppError('Invalid 2FA token payload.', 401);
  }

  const user = await User.scope('withPassword').findByPk(payload.sub);
  if (!user || !user.two_factor_enabled || !user.two_factor_secret) {
    throw new AppError('2FA is not enabled for this account.', 400);
  }

  const isValidCode = speakeasy.totp.verify({
    secret: user.two_factor_secret,
    encoding: 'base32',
    token: String(code),
    window: 1,
  });
  if (!isValidCode) {
    throw new AppError('Invalid 2FA code.', 401);
  }

  const loginPayload = await buildLoginResponse(user);
  return {
    ...loginPayload,
    requires_2fa: false,
  };
};

const refreshSession = async ({ refreshToken }) => {
  if (!refreshToken) {
    throw new AppError('refresh_token is required.', 400);
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
  } catch (error) {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  if (decoded.type !== 'refresh') {
    throw new AppError('Invalid refresh token.', 401);
  }

  const tokenHash = hashToken(refreshToken);
  const tokenRecord = await RefreshToken.findOne({
    where: {
      token_hash: tokenHash,
      revoked_at: null,
      expires_at: { [Op.gt]: new Date() },
    },
  });

  if (!tokenRecord) {
    throw new AppError('Refresh token is revoked or expired.', 401);
  }

  const user = await User.scope('withPassword').findByPk(decoded.sub);
  if (!user || !user.is_active || user.is_locked) {
    throw new AppError('User not allowed to refresh session.', 403);
  }

  tokenRecord.revoked_at = new Date();
  await tokenRecord.save();

  const accessToken = issueAccessToken(user);
  const newRefreshToken = await issueRefreshToken(user);
  return {
    token: accessToken,
    refresh_token: newRefreshToken,
    force_password_change: user.force_password_change,
  };
};

const logout = async ({ refreshToken }) => {
  if (!refreshToken) {
    throw new AppError('refresh_token is required.', 400);
  }

  const tokenHash = hashToken(refreshToken);
  const tokenRecord = await RefreshToken.findOne({
    where: {
      token_hash: tokenHash,
      revoked_at: null,
    },
  });

  if (tokenRecord) {
    tokenRecord.revoked_at = new Date();
    await tokenRecord.save();
  }

  return { message: 'Logged out successfully.' };
};

const requestPasswordReset = async ({ email }) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const user = await User.scope('withPassword').findOne({
    where: { email: normalizedEmail },
  });

  if (!user) {
    return { message: 'If the email exists, a password reset link has been sent.' };
  }

  const rawToken = generateRandomToken();
  await PasswordResetToken.create({
    user_id: user.id,
    token_hash: hashToken(rawToken),
    expires_at: new Date(Date.now() + RESET_TOKEN_EXPIRES_MINUTES * 60 * 1000),
  });

  const resetUrl = `${process.env.APP_PUBLIC_URL || 'http://localhost:4000'}/reset-password?token=${rawToken}`;
  await sendEmailOrLog({
    to: user.email,
    subject: 'Reset your HRM password',
    text: `Use this link to reset your password: ${resetUrl}`,
  });

  return { message: 'If the email exists, a password reset link has been sent.' };
};

const resetPassword = async ({ token, password }) => {
  const tokenHash = hashToken(String(token || ''));
  const resetToken = await PasswordResetToken.findOne({
    where: {
      token_hash: tokenHash,
      used_at: null,
      expires_at: { [Op.gt]: new Date() },
    },
  });

  if (!resetToken) {
    throw new AppError('Invalid or expired reset token.', 400);
  }

  const user = await User.scope('withPassword').findByPk(resetToken.user_id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  user.password = await bcrypt.hash(password, SALT_ROUNDS);
  user.force_password_change = false;
  user.failed_login_attempts = 0;
  user.is_locked = false;
  user.locked_at = null;
  await user.save();

  resetToken.used_at = new Date();
  await resetToken.save();

  await RefreshToken.update(
    { revoked_at: new Date() },
    { where: { user_id: user.id, revoked_at: null } }
  );

  return { message: 'Password reset successful.' };
};

const getCurrentUser = async (userId) => {
  const user = await getUserWithRolesAndPermissions(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return {
    ...publicUserResponse(user),
    roles: (user.roles || []).map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: (role.permissions || []).map((permission) => permission.name),
    })),
    permissions: flattenPermissionNames(user),
  };
};

const getAuthContext = async (userId) => {
  const user = await getUserWithRolesAndPermissions(userId);
  if (!user) {
    throw new AppError('User not found.', 401);
  }

  return {
    id: user.id,
    email: user.email,
    is_active: user.is_active,
    roles: (user.roles || []).map((role) => role.name),
    permissions: flattenPermissionNames(user),
  };
};

const assignRole = async ({ userId, roleName }) => {
  const transaction = await sequelize.transaction();
  try {
    const targetUser = await User.findByPk(userId, { transaction });
    if (!targetUser) {
      throw new AppError('Target user not found.', 404);
    }

    const role = await Role.findOne({
      where: { name: String(roleName).trim() },
      transaction,
    });

    if (!role) {
      throw new AppError('Role not found.', 404);
    }

    await UserRole.findOrCreate({
      where: {
        user_id: targetUser.id,
        role_id: role.id,
      },
      defaults: {
        user_id: targetUser.id,
        role_id: role.id,
      },
      transaction,
    });

    await transaction.commit();
    return { message: 'Role assigned successfully.' };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const getUserById = async (userId) => {
  const user = await getUserWithRolesAndPermissions(userId);
  if (!user) {
    return null;
  }
  return {
    ...publicUserResponse(user),
    roles: (user.roles || []).map((userRole) => ({
      id: userRole.id,
      name: userRole.name,
      description: userRole.description,
    })),
  };
};

const listUsers = async ({ page = 1, limit = 10, search = '', role = '', isActive } = {}) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const offset = (safePage - 1) * safeLimit;

  const where = {};
  if (search) {
    where.email = { [Op.like]: `%${String(search).trim()}%` };
  }
  if (typeof isActive === 'boolean') {
    where.is_active = isActive;
  }

  const roleFilter = String(role || '').trim();
  const includeRole = {
    model: Role,
    as: 'roles',
    attributes: ['id', 'name', 'description'],
    through: { attributes: [] },
  };

  if (roleFilter) {
    includeRole.where = { name: roleFilter };
    includeRole.required = true;
  }

  const { rows, count } = await User.findAndCountAll({
    attributes: ['id', 'email', 'is_active', 'last_login', 'created_at', 'updated_at'],
    where,
    include: [includeRole],
    order: [['id', 'ASC']],
    offset,
    limit: safeLimit,
    distinct: true,
  });

  return {
    items: rows.map((user) => ({
      ...publicUserResponse(user),
      roles: (user.roles || []).map((userRole) => ({
        id: userRole.id,
        name: userRole.name,
        description: userRole.description,
      })),
    })),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: count,
      total_pages: Math.ceil(count / safeLimit),
    },
  };
};

const bootstrapSuperAdmin = async ({ email, password, bootstrapSecret }) => {
  if (process.env.BOOTSTRAP_ADMIN_ENABLED !== 'true') {
    throw new AppError('Bootstrap admin endpoint is disabled.', 403);
  }

  if (!process.env.BOOTSTRAP_ADMIN_SECRET) {
    throw new AppError('BOOTSTRAP_ADMIN_SECRET is not configured.', 500);
  }

  if (bootstrapSecret !== process.env.BOOTSTRAP_ADMIN_SECRET) {
    throw new AppError('Invalid bootstrap secret.', 401);
  }

  const transaction = await sequelize.transaction();
  try {
    await ensureDefaultRbacData(transaction);

    const existingSuperAdmin = await User.findOne({
      attributes: ['id'],
      include: [
        {
          model: Role,
          as: 'roles',
          attributes: [],
          where: { name: 'Super Admin' },
          required: true,
          through: { attributes: [] },
        },
      ],
      transaction,
    });

    if (existingSuperAdmin) {
      throw new AppError('Super Admin already exists.', 409);
    }

    const user = await createUserWithRole({
      email,
      password,
      roleName: 'Super Admin',
      transaction,
    });

    await transaction.commit();
    return publicUserResponse(user);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const deleteUser = async ({ actorUserId, targetUserId }) => {
  if (actorUserId === targetUserId) {
    throw new AppError('Super Admin cannot delete their own account.', 400);
  }

  const targetUser = await User.findByPk(targetUserId);
  if (!targetUser) {
    throw new AppError('User not found.', 404);
  }

  if (!targetUser.is_active) {
    return { message: 'User already deleted.' };
  }

  targetUser.is_active = false;
  await targetUser.save();

  return { message: 'User deleted successfully.' };
};

const updateUser = async ({
  actorUserId,
  targetUserId,
  email,
  password,
  isActive,
  forcePasswordChange,
  isLocked,
}) => {
  const transaction = await sequelize.transaction();
  try {
    const targetUser = await User.scope('withPassword').findByPk(targetUserId, { transaction });
    if (!targetUser) {
      throw new AppError('User not found.', 404);
    }

    if (actorUserId === targetUserId && (isActive === false || isLocked === true)) {
      throw new AppError('Super Admin cannot lock or deactivate their own account.', 400);
    }

    if (typeof email !== 'undefined') {
      const normalizedEmail = String(email).trim().toLowerCase();
      const existingUser = await User.findOne({
        where: { email: normalizedEmail },
        transaction,
      });

      if (existingUser && existingUser.id !== targetUser.id) {
        throw new AppError('Email is already in use.', 409);
      }

      targetUser.email = normalizedEmail;
    }

    if (typeof password !== 'undefined') {
      targetUser.password = await bcrypt.hash(password, SALT_ROUNDS);
    }

    if (typeof isActive !== 'undefined') {
      targetUser.is_active = isActive;
    }

    if (typeof forcePasswordChange !== 'undefined') {
      targetUser.force_password_change = forcePasswordChange;
    }

    if (typeof isLocked !== 'undefined') {
      targetUser.is_locked = isLocked;
      targetUser.locked_at = isLocked ? new Date() : null;
      if (!isLocked) {
        targetUser.failed_login_attempts = 0;
      }
    }

    await targetUser.save({ transaction });
    await transaction.commit();

    return {
      message: 'User updated successfully.',
      data: publicUserResponse(targetUser),
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const setupTwoFactor = async ({ userId }) => {
  const user = await User.scope('withPassword').findByPk(userId);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const secret = speakeasy.generateSecret({
    length: 20,
    name: `HRM (${user.email})`,
  });
  user.two_factor_secret = secret.base32;
  user.two_factor_enabled = false;
  await user.save();

  return {
    secret: secret.base32,
    otpauth_url: secret.otpauth_url,
  };
};

const enableTwoFactor = async ({ userId, code }) => {
  const user = await User.scope('withPassword').findByPk(userId);
  if (!user || !user.two_factor_secret) {
    throw new AppError('2FA setup is required before enabling.', 400);
  }

  const isValidCode = speakeasy.totp.verify({
    secret: user.two_factor_secret,
    encoding: 'base32',
    token: String(code),
    window: 1,
  });
  if (!isValidCode) {
    throw new AppError('Invalid 2FA code.', 400);
  }

  user.two_factor_enabled = true;
  await user.save();

  return { message: '2FA enabled successfully.' };
};

const disableTwoFactor = async ({ userId, code }) => {
  const user = await User.scope('withPassword').findByPk(userId);
  if (!user || !user.two_factor_enabled || !user.two_factor_secret) {
    throw new AppError('2FA is not enabled.', 400);
  }

  const isValidCode = speakeasy.totp.verify({
    secret: user.two_factor_secret,
    encoding: 'base32',
    token: String(code),
    window: 1,
  });
  if (!isValidCode) {
    throw new AppError('Invalid 2FA code.', 400);
  }

  user.two_factor_enabled = false;
  user.two_factor_secret = null;
  await user.save();

  return { message: '2FA disabled successfully.' };
};

const createInvite = async ({ invitedByUserId, email, roleName }) => {
  const transaction = await sequelize.transaction();
  try {
    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
      transaction,
    });
    if (existingUser) {
      throw new AppError('User with this email already exists.', 409);
    }

    const role = await Role.findOne({
      where: { name: String(roleName).trim() },
      transaction,
    });
    if (!role) {
      throw new AppError('Role not found.', 404);
    }

    const rawToken = generateRandomToken();
    const invite = await UserInvite.create(
      {
        email: normalizedEmail,
        role_id: role.id,
        token_hash: hashToken(rawToken),
        invited_by_user_id: invitedByUserId,
        expires_at: new Date(Date.now() + INVITE_TOKEN_EXPIRES_HOURS * 60 * 60 * 1000),
      },
      { transaction }
    );

    await transaction.commit();

    const baseUrl = (process.env.APP_PUBLIC_URL || 'http://localhost:5173').replace(/\/$/, '');
    const inviteUrl = `${baseUrl}/invite/accept?token=${rawToken}`;
    try {
      await sendEmailOrLog({
        to: normalizedEmail,
        subject: 'HRM account invitation',
        text: `You are invited to HRM. Use this invite link: ${inviteUrl}`,
      });
    } catch (emailErr) {
      // Best-effort cleanup so failed invites are not kept as valid tokens.
      await UserInvite.destroy({ where: { id: invite.id } });
      throw emailErr;
    }

    return {
      message: 'Invite created successfully.',
      data: {
        id: invite.id,
        email: invite.email,
        role: role.name,
        expires_at: invite.expires_at,
        invite_token: process.env.NODE_ENV === 'development' ? rawToken : undefined,
      },
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const acceptInvite = async ({ inviteToken, password }) => {
  const transaction = await sequelize.transaction();
  try {
    const invite = await UserInvite.findOne({
      where: {
        token_hash: hashToken(String(inviteToken || '')),
        accepted_at: null,
        expires_at: { [Op.gt]: new Date() },
      },
      include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
      transaction,
    });

    if (!invite) {
      throw new AppError('Invalid or expired invite token.', 400);
    }

    const user = await createUserWithRoleId({
      email: invite.email,
      password,
      roleId: invite.role_id,
      transaction,
    });

    invite.accepted_at = new Date();
    await invite.save({ transaction });
    await transaction.commit();

    return {
      message: 'Invite accepted successfully.',
      data: publicUserResponse(user),
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const listRolesWithPermissions = async () => {
  const roles = await Role.findAll({
    attributes: ['id', 'name', 'description'],
    include: [
      {
        model: Permission,
        as: 'permissions',
        attributes: ['id', 'name', 'description'],
        through: { attributes: [] },
      },
    ],
    order: [['id', 'ASC']],
  });

  return roles.map((role) => ({
    id: role.id,
    name: role.name,
    description: role.description,
    permissions: (role.permissions || []).map((permission) => ({
      id: permission.id,
      name: permission.name,
      description: permission.description,
    })),
  }));
};

const createRole = async ({ name, description }) => {
  const trimmedName = String(name || '').trim();
  if (!trimmedName) {
    throw new AppError('Role name is required.', 400);
  }

  const existingRole = await Role.findOne({ where: { name: trimmedName } });
  if (existingRole) {
    throw new AppError('Role already exists.', 409);
  }

  const role = await Role.create({
    name: trimmedName,
    description: description ? String(description).trim() : null,
  });

  return {
    id: role.id,
    name: role.name,
    description: role.description,
  };
};

const createPermission = async ({ name, description }) => {
  const trimmedName = String(name || '').trim();
  if (!trimmedName) {
    throw new AppError('Permission name is required.', 400);
  }

  const existingPermission = await Permission.findOne({ where: { name: trimmedName } });
  if (existingPermission) {
    throw new AppError('Permission already exists.', 409);
  }

  const permission = await Permission.create({
    name: trimmedName,
    description: description ? String(description).trim() : null,
  });

  return {
    id: permission.id,
    name: permission.name,
    description: permission.description,
  };
};

const assignPermissionToRole = async ({ roleName, permissionName }) => {
  const role = await Role.findOne({ where: { name: String(roleName || '').trim() } });
  if (!role) {
    throw new AppError('Role not found.', 404);
  }

  const permission = await Permission.findOne({
    where: { name: String(permissionName || '').trim() },
  });
  if (!permission) {
    throw new AppError('Permission not found.', 404);
  }

  await role.addPermission(permission);
  return { message: 'Permission assigned to role successfully.' };
};

module.exports = {
  register,
  login,
  verifyLogin2FA,
  refreshSession,
  logout,
  requestPasswordReset,
  resetPassword,
  setupTwoFactor,
  enableTwoFactor,
  disableTwoFactor,
  createInvite,
  acceptInvite,
  listRolesWithPermissions,
  createRole,
  createPermission,
  assignPermissionToRole,
  getCurrentUser,
  getAuthContext,
  assignRole,
  getUserById,
  listUsers,
  bootstrapSuperAdmin,
  deleteUser,
  updateUser,
};
