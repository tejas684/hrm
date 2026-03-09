'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db');

const UserModel = require('./User');
const RoleModel = require('./Role');
const PermissionModel = require('./Permission');
const UserRoleModel = require('./UserRole');
const RolePermissionModel = require('./RolePermission');
const AuditLogModel = require('./AuditLog');
const RefreshTokenModel = require('./RefreshToken');
const PasswordResetTokenModel = require('./PasswordResetToken');
const UserInviteModel = require('./UserInvite');

const User = UserModel(sequelize, DataTypes);
const Role = RoleModel(sequelize, DataTypes);
const Permission = PermissionModel(sequelize, DataTypes);
const UserRole = UserRoleModel(sequelize, DataTypes);
const RolePermission = RolePermissionModel(sequelize, DataTypes);
const AuditLog = AuditLogModel(sequelize, DataTypes);
const RefreshToken = RefreshTokenModel(sequelize, DataTypes);
const PasswordResetToken = PasswordResetTokenModel(sequelize, DataTypes);
const UserInvite = UserInviteModel(sequelize, DataTypes);

User.belongsToMany(Role, {
  through: UserRole,
  foreignKey: 'user_id',
  otherKey: 'role_id',
  as: 'roles',
});

Role.belongsToMany(User, {
  through: UserRole,
  foreignKey: 'role_id',
  otherKey: 'user_id',
  as: 'users',
});

Role.belongsToMany(Permission, {
  through: RolePermission,
  foreignKey: 'role_id',
  otherKey: 'permission_id',
  as: 'permissions',
});

Permission.belongsToMany(Role, {
  through: RolePermission,
  foreignKey: 'permission_id',
  otherKey: 'role_id',
  as: 'roles',
});

User.hasMany(AuditLog, {
  foreignKey: 'user_id',
  as: 'audit_logs',
});

User.hasMany(RefreshToken, {
  foreignKey: 'user_id',
  as: 'refresh_tokens',
});

RefreshToken.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

User.hasMany(PasswordResetToken, {
  foreignKey: 'user_id',
  as: 'password_reset_tokens',
});

PasswordResetToken.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

Role.hasMany(UserInvite, {
  foreignKey: 'role_id',
  as: 'invites',
});

UserInvite.belongsTo(Role, {
  foreignKey: 'role_id',
  as: 'role',
});

User.hasMany(UserInvite, {
  foreignKey: 'invited_by_user_id',
  as: 'created_invites',
});

UserInvite.belongsTo(User, {
  foreignKey: 'invited_by_user_id',
  as: 'invited_by',
});

AuditLog.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user',
});

module.exports = {
  sequelize,
  User,
  Role,
  Permission,
  UserRole,
  RolePermission,
  AuditLog,
  RefreshToken,
  PasswordResetToken,
  UserInvite,
};
