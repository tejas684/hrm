'use strict';

module.exports = (sequelize, DataTypes) => {
  const EmployeeJobHistory = sequelize.define(
    'EmployeeJobHistory',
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
      },
      effective_from: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      effective_to: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      department_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
      designation_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
      grade_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
      location_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
      cost_center_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
      manager_employee_id: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: true,
      },
      remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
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
      tableName: 'employee_job_histories',
      underscored: true,
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );

  return EmployeeJobHistory;
};
