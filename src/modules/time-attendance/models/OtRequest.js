'use strict';
module.exports = (sequelize, DataTypes) => {
  const OtRequest = sequelize.define('OtRequest', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
    employee_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    attendance_record_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    requested_minutes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    approved_minutes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
    status: { type: DataTypes.STRING(20), defaultValue: 'pending' },
    approved_by_user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    approved_at: { type: DataTypes.DATE, allowNull: true },
    remarks: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { tableName: 'ot_requests', underscored: true, timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' });
  return OtRequest;
};
