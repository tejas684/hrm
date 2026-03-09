'use strict';

const AppError = require('../../../utils/app-error');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ensureValidId = (value, fieldLabel) => {
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed <= 0) {
    throw new AppError(`${fieldLabel} must be a valid positive number.`, 400);
  }
  return parsed;
};

const validateCodeAndName = (code, name, nameField = 'name') => {
  if (!code || typeof code !== 'string' || !code.trim()) {
    throw new AppError('code is required.', 400);
  }
  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new AppError(`${nameField} is required.`, 400);
  }
};

const validateIdParam = (req, res, next) => {
  try {
    ensureValidId(req.params.id, 'id');
    next();
  } catch (error) {
    next(error);
  }
};

const validateEmployeeIdParam = (req, res, next) => {
  try {
    ensureValidId(req.params.id, 'employee id');
    next();
  } catch (error) {
    next(error);
  }
};

const validateDocumentIdParam = (req, res, next) => {
  try {
    ensureValidId(req.params.documentId, 'document id');
    next();
  } catch (error) {
    next(error);
  }
};

const validateCreateLocation = (req, res, next) => {
  try {
    const { code, name } = req.body || {};
    validateCodeAndName(code, name);
    next();
  } catch (error) {
    next(error);
  }
};

const validateUpdateLocation = (req, res, next) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      throw new AppError('At least one field is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateCreateDepartment = (req, res, next) => {
  try {
    const { code, name, parent_department_id: parentDepartmentId, location_id: locationId } = req.body || {};
    validateCodeAndName(code, name);

    if (typeof parentDepartmentId !== 'undefined') {
      ensureValidId(parentDepartmentId, 'parent_department_id');
    }
    if (typeof locationId !== 'undefined') {
      ensureValidId(locationId, 'location_id');
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateUpdateDepartment = (req, res, next) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      throw new AppError('At least one field is required.', 400);
    }
    const { parent_department_id: parentDepartmentId, location_id: locationId } = req.body || {};
    if (typeof parentDepartmentId !== 'undefined' && parentDepartmentId !== null) {
      ensureValidId(parentDepartmentId, 'parent_department_id');
    }
    if (typeof locationId !== 'undefined' && locationId !== null) {
      ensureValidId(locationId, 'location_id');
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateCreateDesignation = (req, res, next) => {
  try {
    const { code, title, department_id: departmentId } = req.body || {};
    validateCodeAndName(code, title, 'title');
    if (typeof departmentId !== 'undefined') {
      ensureValidId(departmentId, 'department_id');
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateCreateGrade = (req, res, next) => {
  try {
    const { code, name } = req.body || {};
    validateCodeAndName(code, name);
    next();
  } catch (error) {
    next(error);
  }
};

const validateCreateCostCenter = (req, res, next) => {
  try {
    const { code, name, department_id: departmentId, location_id: locationId } = req.body || {};
    validateCodeAndName(code, name);
    if (typeof departmentId !== 'undefined') {
      ensureValidId(departmentId, 'department_id');
    }
    if (typeof locationId !== 'undefined') {
      ensureValidId(locationId, 'location_id');
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateUpdateMaster = (req, res, next) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      throw new AppError('At least one field is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateCreateEmployee = (req, res, next) => {
  try {
    const {
      employee_code: employeeCode,
      first_name: firstName,
      last_name: lastName,
      email,
      join_date: joinDate,
      employment_type: employmentType,
      manager_employee_id: managerEmployeeId,
      user_id: userId,
    } = req.body || {};

    if (!employeeCode || !String(employeeCode).trim()) {
      throw new AppError('employee_code is required.', 400);
    }
    if (!firstName || !String(firstName).trim()) {
      throw new AppError('first_name is required.', 400);
    }
    if (!lastName || !String(lastName).trim()) {
      throw new AppError('last_name is required.', 400);
    }
    if (!email || !emailRegex.test(String(email).trim())) {
      throw new AppError('Valid email is required.', 400);
    }
    if (!joinDate) {
      throw new AppError('join_date is required.', 400);
    }
    if (!employmentType || !String(employmentType).trim()) {
      throw new AppError('employment_type is required.', 400);
    }

    if (typeof managerEmployeeId !== 'undefined' && managerEmployeeId !== null) {
      ensureValidId(managerEmployeeId, 'manager_employee_id');
    }
    if (typeof userId !== 'undefined' && userId !== null) {
      ensureValidId(userId, 'user_id');
    }

    next();
  } catch (error) {
    next(error);
  }
};

const validateUpdateEmployee = (req, res, next) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      throw new AppError('At least one field is required.', 400);
    }
    if (typeof req.body.email !== 'undefined' && !emailRegex.test(String(req.body.email).trim())) {
      throw new AppError('Valid email is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateUpdateEmployeeStatus = (req, res, next) => {
  try {
    const { status } = req.body || {};
    const allowedStatus = ['active', 'inactive', 'separated'];
    if (!status || !allowedStatus.includes(String(status).trim().toLowerCase())) {
      throw new AppError('status must be one of: active, inactive, separated.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateCreateJobHistory = (req, res, next) => {
  try {
    const { effective_from: effectiveFrom, effective_to: effectiveTo, manager_employee_id: managerEmployeeId } = req.body || {};
    if (!effectiveFrom) {
      throw new AppError('effective_from is required.', 400);
    }
    if (effectiveTo && new Date(effectiveTo) < new Date(effectiveFrom)) {
      throw new AppError('effective_to cannot be earlier than effective_from.', 400);
    }
    if (typeof managerEmployeeId !== 'undefined' && managerEmployeeId !== null) {
      ensureValidId(managerEmployeeId, 'manager_employee_id');
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateCreateEmployeeDocument = (req, res, next) => {
  try {
    const { document_type: documentType, document_name: documentName, file_url: fileUrl } = req.body || {};
    if (!documentType || !String(documentType).trim()) {
      throw new AppError('document_type is required.', 400);
    }
    if (!documentName || !String(documentName).trim()) {
      throw new AppError('document_name is required.', 400);
    }
    if (!fileUrl || !String(fileUrl).trim()) {
      throw new AppError('file_url is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

const validateUpdateEmployeeDocument = (req, res, next) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      throw new AppError('At least one field is required.', 400);
    }
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  validateIdParam,
  validateEmployeeIdParam,
  validateDocumentIdParam,
  validateCreateLocation,
  validateUpdateLocation,
  validateCreateDepartment,
  validateUpdateDepartment,
  validateCreateDesignation,
  validateCreateGrade,
  validateCreateCostCenter,
  validateUpdateMaster,
  validateCreateEmployee,
  validateUpdateEmployee,
  validateUpdateEmployeeStatus,
  validateCreateJobHistory,
  validateCreateEmployeeDocument,
  validateUpdateEmployeeDocument,
};
