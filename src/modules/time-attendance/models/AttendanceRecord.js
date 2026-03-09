'use strict';

module.exports = (sequelize, DataTypes) => {
  const AttendanceRecord = sequelize.define(
    'AttendanceRecord',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
      employee_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      date: { type: DataTypes.DATEONLY, allowNull: false },
      check_in: { type: DataTypes.DATE, allowNull: true },
      check_out: { type: DataTypes.DATE, allowNull: true },
      shift_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      working_minutes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      late_minutes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      early_out_minutes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      ot_minutes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      ot_approved_at: { type: DataTypes.DATE, allowNull: true },
      source: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'manual' },
      status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'present' },
      remarks: { type: DataTypes.TEXT, allowNull: true },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'attendance_records', underscored: true, timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' }
  );
  return AttendanceRecord;
};
