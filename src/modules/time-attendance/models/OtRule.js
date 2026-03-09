'use strict';

module.exports = (sequelize, DataTypes) => {
  const OtRule = sequelize.define(
    'OtRule',
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
      code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      name: { type: DataTypes.STRING(150), allowNull: false },
      multiplier: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
      min_minutes_after_shift: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { tableName: 'ot_rules', underscored: true, timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' }
  );
  return OtRule;
};
