'use strict';

module.exports = (sequelize, DataTypes) => {
  const EmployeePfConfig = sequelize.define(
    'EmployeePfConfig',
    {
      id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true,
      },
      employee_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        unique: true,
      },
      uan: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      pf_number: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      voluntary_pf_percent: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: 'employee_pf_configs',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );
  return EmployeePfConfig;
};
