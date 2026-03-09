'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db');
const { User } = require('../../auth/models');

const LocationModel = require('./Location');
const DepartmentModel = require('./Department');
const DesignationModel = require('./Designation');
const GradeModel = require('./Grade');
const CostCenterModel = require('./CostCenter');
const EmployeeModel = require('./Employee');
const EmployeeJobHistoryModel = require('./EmployeeJobHistory');
const EmployeeDocumentModel = require('./EmployeeDocument');

const Location = LocationModel(sequelize, DataTypes);
const Department = DepartmentModel(sequelize, DataTypes);
const Designation = DesignationModel(sequelize, DataTypes);
const Grade = GradeModel(sequelize, DataTypes);
const CostCenter = CostCenterModel(sequelize, DataTypes);
const Employee = EmployeeModel(sequelize, DataTypes);
const EmployeeJobHistory = EmployeeJobHistoryModel(sequelize, DataTypes);
const EmployeeDocument = EmployeeDocumentModel(sequelize, DataTypes);

Department.belongsTo(Department, { as: 'parent_department', foreignKey: 'parent_department_id' });
Department.hasMany(Department, { as: 'child_departments', foreignKey: 'parent_department_id' });
Department.belongsTo(Location, { as: 'location', foreignKey: 'location_id' });

Designation.belongsTo(Department, { as: 'department', foreignKey: 'department_id' });

CostCenter.belongsTo(Department, { as: 'department', foreignKey: 'department_id' });
CostCenter.belongsTo(Location, { as: 'location', foreignKey: 'location_id' });

Employee.belongsTo(User, { as: 'user', foreignKey: 'user_id' });
Employee.belongsTo(Employee, { as: 'manager', foreignKey: 'manager_employee_id' });
Employee.belongsTo(Department, { as: 'department', foreignKey: 'department_id' });
Employee.belongsTo(Designation, { as: 'designation', foreignKey: 'designation_id' });
Employee.belongsTo(Grade, { as: 'grade', foreignKey: 'grade_id' });
Employee.belongsTo(Location, { as: 'location', foreignKey: 'location_id' });
Employee.belongsTo(CostCenter, { as: 'cost_center', foreignKey: 'cost_center_id' });

Employee.hasMany(EmployeeJobHistory, { as: 'job_history', foreignKey: 'employee_id' });
Employee.hasMany(EmployeeDocument, { as: 'documents', foreignKey: 'employee_id' });

EmployeeJobHistory.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
EmployeeJobHistory.belongsTo(Employee, { as: 'manager', foreignKey: 'manager_employee_id' });
EmployeeJobHistory.belongsTo(Department, { as: 'department', foreignKey: 'department_id' });
EmployeeJobHistory.belongsTo(Designation, { as: 'designation', foreignKey: 'designation_id' });
EmployeeJobHistory.belongsTo(Grade, { as: 'grade', foreignKey: 'grade_id' });
EmployeeJobHistory.belongsTo(Location, { as: 'location', foreignKey: 'location_id' });
EmployeeJobHistory.belongsTo(CostCenter, { as: 'cost_center', foreignKey: 'cost_center_id' });

EmployeeDocument.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
EmployeeDocument.belongsTo(User, { as: 'verified_by', foreignKey: 'verified_by_user_id' });

module.exports = {
  sequelize,
  Location,
  Department,
  Designation,
  Grade,
  CostCenter,
  Employee,
  EmployeeJobHistory,
  EmployeeDocument,
};
