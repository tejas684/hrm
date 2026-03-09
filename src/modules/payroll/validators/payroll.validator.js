'use strict';

const AppError = require('../../../utils/app-error');

const validId = (value, label) => {
  const n = Number(value);
  if (!value || Number.isNaN(n) || n <= 0) throw new AppError(`Valid ${label} is required.`, 400);
  return n;
};

const validateIdParam = (req, res, next) => {
  try {
    validId(req.params.id, 'id');
    next();
  } catch (e) {
    next(e);
  }
};

const validateEmployeeIdParam = (req, res, next) => {
  try {
    validId(req.params.employeeId, 'employee id');
    next();
  } catch (e) {
    next(e);
  }
};

const validateCreatePayComponent = (req, res, next) => {
  try {
    const { code, name, type } = req.body || {};
    if (!code || !String(code).trim()) throw new AppError('code is required.', 400);
    if (!name || !String(name).trim()) throw new AppError('name is required.', 400);
    if (!type || !['earning', 'deduction'].includes(String(type).trim().toLowerCase()))
      throw new AppError('type must be earning or deduction.', 400);
    next();
  } catch (e) {
    next(e);
  }
};

const validateUpdatePayComponent = (req, res, next) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) throw new AppError('At least one field is required.', 400);
    next();
  } catch (e) {
    next(e);
  }
};

const validateCreateSalaryStructure = (req, res, next) => {
  try {
    const employeeId = req.body?.employee_id ?? req.params?.employeeId;
    const { component_id, amount, effective_from } = req.body || {};
    validId(employeeId, 'employee_id');
    validId(component_id, 'component_id');
    if (amount === undefined || amount === null) throw new AppError('amount is required.', 400);
    if (Number.isNaN(Number(amount)) || Number(amount) < 0) throw new AppError('amount must be non-negative.', 400);
    if (!effective_from) throw new AppError('effective_from is required.', 400);
    next();
  } catch (e) {
    next(e);
  }
};

const validateCreatePayrollRun = (req, res, next) => {
  try {
    const { month, year } = req.body || {};
    const m = Number(month);
    const y = Number(year);
    if (!month || Number.isNaN(m) || m < 1 || m > 12) throw new AppError('month must be 1-12.', 400);
    if (!year || Number.isNaN(y)) throw new AppError('year is required.', 400);
    next();
  } catch (e) {
    next(e);
  }
};

const validateTaxDeclaration = (req, res, next) => {
  try {
    const { employee_id, financial_year } = req.body || {};
    validId(employee_id, 'employee_id');
    if (!financial_year || !String(financial_year).trim()) throw new AppError('financial_year is required (e.g. 2025-26).', 400);
    next();
  } catch (e) {
    next(e);
  }
};

module.exports = {
  validateIdParam,
  validateEmployeeIdParam,
  validateCreatePayComponent,
  validateUpdatePayComponent,
  validateCreateSalaryStructure,
  validateCreatePayrollRun,
  validateTaxDeclaration,
};
