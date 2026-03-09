'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db');
const { Employee } = require('../../core-hr/models');

const PayComponentModel = require('./PayComponent');
const EmployeeSalaryStructureModel = require('./EmployeeSalaryStructure');
const PayrollRunModel = require('./PayrollRun');
const PayrollRunEmployeeModel = require('./PayrollRunEmployee');
const PayrollRunLineItemModel = require('./PayrollRunLineItem');
const EmployeePfConfigModel = require('./EmployeePfConfig');
const EmployeeEsiConfigModel = require('./EmployeeEsiConfig');
const EmployeeTaxDeclarationModel = require('./EmployeeTaxDeclaration');

const PayComponent = PayComponentModel(sequelize, DataTypes);
const EmployeeSalaryStructure = EmployeeSalaryStructureModel(sequelize, DataTypes);
const PayrollRun = PayrollRunModel(sequelize, DataTypes);
const PayrollRunEmployee = PayrollRunEmployeeModel(sequelize, DataTypes);
const PayrollRunLineItem = PayrollRunLineItemModel(sequelize, DataTypes);
const EmployeePfConfig = EmployeePfConfigModel(sequelize, DataTypes);
const EmployeeEsiConfig = EmployeeEsiConfigModel(sequelize, DataTypes);
const EmployeeTaxDeclaration = EmployeeTaxDeclarationModel(sequelize, DataTypes);

EmployeeSalaryStructure.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
EmployeeSalaryStructure.belongsTo(PayComponent, { as: 'component', foreignKey: 'component_id' });
Employee.hasMany(EmployeeSalaryStructure, { as: 'salary_structures', foreignKey: 'employee_id' });
PayComponent.hasMany(EmployeeSalaryStructure, { as: 'salary_structures', foreignKey: 'component_id' });

PayrollRun.hasMany(PayrollRunEmployee, { as: 'run_employees', foreignKey: 'payroll_run_id' });
PayrollRunEmployee.belongsTo(PayrollRun, { as: 'payroll_run', foreignKey: 'payroll_run_id' });
PayrollRunEmployee.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
PayrollRunEmployee.hasMany(PayrollRunLineItem, { as: 'line_items', foreignKey: 'payroll_run_employee_id' });
PayrollRunLineItem.belongsTo(PayrollRunEmployee, { as: 'payroll_run_employee', foreignKey: 'payroll_run_employee_id' });
PayrollRunLineItem.belongsTo(PayComponent, { as: 'component', foreignKey: 'component_id' });
Employee.hasMany(PayrollRunEmployee, { as: 'payroll_run_employees', foreignKey: 'employee_id' });

EmployeePfConfig.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
Employee.hasOne(EmployeePfConfig, { as: 'pf_config', foreignKey: 'employee_id' });

EmployeeEsiConfig.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
Employee.hasOne(EmployeeEsiConfig, { as: 'esi_config', foreignKey: 'employee_id' });

EmployeeTaxDeclaration.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
Employee.hasMany(EmployeeTaxDeclaration, { as: 'tax_declarations', foreignKey: 'employee_id' });

module.exports = {
  sequelize,
  PayComponent,
  EmployeeSalaryStructure,
  PayrollRun,
  PayrollRunEmployee,
  PayrollRunLineItem,
  EmployeePfConfig,
  EmployeeEsiConfig,
  EmployeeTaxDeclaration,
};
