'use strict';

module.exports = (sequelize, DataTypes) => {
  const LeaveApplication = sequelize.define(
    'LeaveApplication',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
      employee_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      leave_type_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      from_date: { type: DataTypes.DATEONLY, allowNull: false },
      to_date: { type: DataTypes.DATEONLY, allowNull: false },
      total_days: { type: DataTypes.DECIMAL(4, 2), allowNull: false },
      reason: { type: DataTypes.TEXT, allowNull: true },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'pending' },
      approved_by_user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      approved_at: { type: DataTypes.DATE, allowNull: true },
      remarks: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'leave_applications', underscored: true, timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' }
  );
  return LeaveApplication;
};
