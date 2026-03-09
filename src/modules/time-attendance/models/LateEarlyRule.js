'use strict';

module.exports = (sequelize, DataTypes) => {
  const LateEarlyRule = sequelize.define(
    'LateEarlyRule',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(100), allowNull: false },
      rule_type: { type: DataTypes.STRING(20), allowNull: false },
      grace_minutes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      deduct_per_minute: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'late_early_rules', underscored: true, timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' }
  );
  return LateEarlyRule;
};
