'use strict';
module.exports = (sequelize, DataTypes) => {
  const LeaveBalance = sequelize.define('LeaveBalance', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    employee_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    leave_type_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    year: { type: DataTypes.INTEGER, allowNull: false },
    opening_balance: { type: DataTypes.DECIMAL(6, 2), defaultValue: 0 },
    accrued: { type: DataTypes.DECIMAL(6, 2), defaultValue: 0 },
    used: { type: DataTypes.DECIMAL(6, 2), defaultValue: 0 },
    carry_forward: { type: DataTypes.DECIMAL(6, 2), defaultValue: 0 },
    closing_balance: { type: DataTypes.DECIMAL(6, 2), defaultValue: 0 },
    encashed: { type: DataTypes.DECIMAL(6, 2), defaultValue: 0 },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { tableName: 'leave_balances', underscored: true, timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' });
  return LeaveBalance;
};
