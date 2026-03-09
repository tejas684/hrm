'use strict';
module.exports = (sequelize, DataTypes) => {
  const LeaveType = sequelize.define('LeaveType', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    is_paid: { type: DataTypes.BOOLEAN, defaultValue: true },
    max_days_per_year: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    carry_forward_days: { type: DataTypes.DECIMAL(5, 2), allowNull: true, defaultValue: 0 },
    encashable: { type: DataTypes.BOOLEAN, defaultValue: false },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { tableName: 'leave_types', underscored: true, timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' });
  return LeaveType;
};
