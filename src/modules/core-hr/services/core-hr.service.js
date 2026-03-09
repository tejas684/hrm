'use strict';

const { Op } = require('sequelize');

const AppError = require('../../../utils/app-error');
const { User } = require('../../auth/models');
const {
  sequelize,
  Location,
  Department,
  Designation,
  Grade,
  CostCenter,
  Employee,
  EmployeeJobHistory,
  EmployeeDocument,
} = require('../models');

const normalizeText = (value) => (typeof value === 'string' ? value.trim() : value);
const normalizeEmail = (value) => String(value || '').trim().toLowerCase();

const ensureEntityExists = async (Model, id, label, options = {}) => {
  if (typeof id === 'undefined' || id === null) {
    return null;
  }
  const instance = await Model.findByPk(id, options);
  if (!instance) {
    throw new AppError(`${label} not found.`, 404);
  }
  return instance;
};

const ensureNoDependency = async (Model, where, message) => {
  const count = await Model.count({ where });
  if (count > 0) {
    throw new AppError(message, 409);
  }
};

const assertUnique = async (Model, where, message, options = {}) => {
  const existing = await Model.findOne({ where, ...options });
  if (existing) {
    throw new AppError(message, 409);
  }
};

const parsePagination = ({ page = 1, limit = 10 } = {}) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  return {
    page: safePage,
    limit: safeLimit,
    offset: (safePage - 1) * safeLimit,
  };
};

const listWrapper = (rows, count, page, limit) => ({
  items: rows,
  pagination: {
    page,
    limit,
    total: count,
    total_pages: Math.ceil(count / limit),
  },
});

const includeEmployeeCore = [
  { model: Department, as: 'department', attributes: ['id', 'code', 'name'] },
  { model: Designation, as: 'designation', attributes: ['id', 'code', 'title'] },
  { model: Grade, as: 'grade', attributes: ['id', 'code', 'name'] },
  { model: Location, as: 'location', attributes: ['id', 'code', 'name'] },
  { model: CostCenter, as: 'cost_center', attributes: ['id', 'code', 'name'] },
  { model: Employee, as: 'manager', attributes: ['id', 'employee_code', 'first_name', 'last_name'] },
];

const publicEmployee = (employee) => ({
  id: employee.id,
  employee_code: employee.employee_code,
  user_id: employee.user_id,
  first_name: employee.first_name,
  last_name: employee.last_name,
  email: employee.email,
  phone: employee.phone,
  dob: employee.dob,
  gender: employee.gender,
  join_date: employee.join_date,
  confirmation_date: employee.confirmation_date,
  employment_type: employee.employment_type,
  status: employee.status,
  is_active: employee.is_active,
  department: employee.department || null,
  designation: employee.designation || null,
  grade: employee.grade || null,
  location: employee.location || null,
  cost_center: employee.cost_center || null,
  manager: employee.manager || null,
  created_at: employee.created_at,
  updated_at: employee.updated_at,
});

const createLocation = async (payload) => {
  const code = normalizeText(payload.code);
  const name = normalizeText(payload.name);
  await assertUnique(Location, { code }, 'Location code already exists.');
  const location = await Location.create({
    ...payload,
    code,
    name,
  });
  return location;
};

const listLocations = async ({ page, limit, search = '' } = {}) => {
  const pagination = parsePagination({ page, limit });
  const where = {};
  if (search) {
    where[Op.or] = [{ code: { [Op.like]: `%${String(search).trim()}%` } }, { name: { [Op.like]: `%${String(search).trim()}%` } }];
  }
  const { rows, count } = await Location.findAndCountAll({
    where,
    order: [['id', 'ASC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const updateLocation = async (id, payload) => {
  const location = await ensureEntityExists(Location, id, 'Location');
  if (payload.code && payload.code !== location.code) {
    await assertUnique(Location, { code: normalizeText(payload.code) }, 'Location code already exists.');
  }
  await location.update({
    ...payload,
    code: payload.code ? normalizeText(payload.code) : location.code,
    name: payload.name ? normalizeText(payload.name) : location.name,
  });
  return location;
};

const deleteLocation = async (id) => {
  const location = await ensureEntityExists(Location, id, 'Location');
  await ensureNoDependency(Department, { location_id: id }, 'Cannot delete location. It is linked to departments.');
  await ensureNoDependency(CostCenter, { location_id: id }, 'Cannot delete location. It is linked to cost centers.');
  await ensureNoDependency(Employee, { location_id: id }, 'Cannot delete location. It is linked to employees.');
  await ensureNoDependency(EmployeeJobHistory, { location_id: id }, 'Cannot delete location. It is linked to employee job history.');
  await location.destroy();
  return { message: 'Location deleted successfully.' };
};

const createDepartment = async (payload) => {
  const code = normalizeText(payload.code);
  const name = normalizeText(payload.name);
  await assertUnique(Department, { code }, 'Department code already exists.');
  await ensureEntityExists(Department, payload.parent_department_id, 'Parent department');
  await ensureEntityExists(Location, payload.location_id, 'Location');
  return Department.create({ ...payload, code, name });
};

const listDepartments = async ({ page, limit, search = '' } = {}) => {
  const pagination = parsePagination({ page, limit });
  const where = {};
  if (search) {
    where[Op.or] = [{ code: { [Op.like]: `%${String(search).trim()}%` } }, { name: { [Op.like]: `%${String(search).trim()}%` } }];
  }
  const { rows, count } = await Department.findAndCountAll({
    where,
    include: [
      { model: Department, as: 'parent_department', attributes: ['id', 'code', 'name'] },
      { model: Location, as: 'location', attributes: ['id', 'code', 'name'] },
    ],
    order: [['id', 'ASC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const updateDepartment = async (id, payload) => {
  const department = await ensureEntityExists(Department, id, 'Department');
  if (payload.code && payload.code !== department.code) {
    await assertUnique(Department, { code: normalizeText(payload.code) }, 'Department code already exists.');
  }
  if (payload.parent_department_id && Number(payload.parent_department_id) === Number(id)) {
    throw new AppError('Department cannot be parent of itself.', 400);
  }
  await ensureEntityExists(Department, payload.parent_department_id, 'Parent department');
  await ensureEntityExists(Location, payload.location_id, 'Location');
  await department.update({
    ...payload,
    code: payload.code ? normalizeText(payload.code) : department.code,
    name: payload.name ? normalizeText(payload.name) : department.name,
  });
  return department;
};

const deleteDepartment = async (id) => {
  const department = await ensureEntityExists(Department, id, 'Department');
  await ensureNoDependency(Department, { parent_department_id: id }, 'Cannot delete department. It has child departments.');
  await ensureNoDependency(Designation, { department_id: id }, 'Cannot delete department. It is linked to designations.');
  await ensureNoDependency(CostCenter, { department_id: id }, 'Cannot delete department. It is linked to cost centers.');
  await ensureNoDependency(Employee, { department_id: id }, 'Cannot delete department. It is linked to employees.');
  await ensureNoDependency(EmployeeJobHistory, { department_id: id }, 'Cannot delete department. It is linked to employee job history.');
  await department.destroy();
  return { message: 'Department deleted successfully.' };
};

const createDesignation = async (payload) => {
  const code = normalizeText(payload.code);
  await assertUnique(Designation, { code }, 'Designation code already exists.');
  await ensureEntityExists(Department, payload.department_id, 'Department');
  return Designation.create({
    ...payload,
    code,
    title: normalizeText(payload.title),
  });
};

const listDesignations = async ({ page, limit, search = '' } = {}) => {
  const pagination = parsePagination({ page, limit });
  const where = {};
  if (search) {
    where[Op.or] = [{ code: { [Op.like]: `%${String(search).trim()}%` } }, { title: { [Op.like]: `%${String(search).trim()}%` } }];
  }
  const { rows, count } = await Designation.findAndCountAll({
    where,
    include: [{ model: Department, as: 'department', attributes: ['id', 'code', 'name'] }],
    order: [['id', 'ASC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const updateDesignation = async (id, payload) => {
  const designation = await ensureEntityExists(Designation, id, 'Designation');
  if (payload.code && payload.code !== designation.code) {
    await assertUnique(Designation, { code: normalizeText(payload.code) }, 'Designation code already exists.');
  }
  await ensureEntityExists(Department, payload.department_id, 'Department');
  await designation.update({
    ...payload,
    code: payload.code ? normalizeText(payload.code) : designation.code,
    title: payload.title ? normalizeText(payload.title) : designation.title,
  });
  return designation;
};

const deleteDesignation = async (id) => {
  const designation = await ensureEntityExists(Designation, id, 'Designation');
  await ensureNoDependency(Employee, { designation_id: id }, 'Cannot delete designation. It is linked to employees.');
  await ensureNoDependency(EmployeeJobHistory, { designation_id: id }, 'Cannot delete designation. It is linked to employee job history.');
  await designation.destroy();
  return { message: 'Designation deleted successfully.' };
};

const createGrade = async (payload) => {
  const code = normalizeText(payload.code);
  await assertUnique(Grade, { code }, 'Grade code already exists.');
  return Grade.create({
    ...payload,
    code,
    name: normalizeText(payload.name),
  });
};

const listGrades = async ({ page, limit, search = '' } = {}) => {
  const pagination = parsePagination({ page, limit });
  const where = {};
  if (search) {
    where[Op.or] = [{ code: { [Op.like]: `%${String(search).trim()}%` } }, { name: { [Op.like]: `%${String(search).trim()}%` } }];
  }
  const { rows, count } = await Grade.findAndCountAll({
    where,
    order: [['id', 'ASC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const updateGrade = async (id, payload) => {
  const grade = await ensureEntityExists(Grade, id, 'Grade');
  if (payload.code && payload.code !== grade.code) {
    await assertUnique(Grade, { code: normalizeText(payload.code) }, 'Grade code already exists.');
  }
  await grade.update({
    ...payload,
    code: payload.code ? normalizeText(payload.code) : grade.code,
    name: payload.name ? normalizeText(payload.name) : grade.name,
  });
  return grade;
};

const deleteGrade = async (id) => {
  const grade = await ensureEntityExists(Grade, id, 'Grade');
  await ensureNoDependency(Employee, { grade_id: id }, 'Cannot delete grade. It is linked to employees.');
  await ensureNoDependency(EmployeeJobHistory, { grade_id: id }, 'Cannot delete grade. It is linked to employee job history.');
  await grade.destroy();
  return { message: 'Grade deleted successfully.' };
};

const createCostCenter = async (payload) => {
  const code = normalizeText(payload.code);
  await assertUnique(CostCenter, { code }, 'Cost center code already exists.');
  await ensureEntityExists(Department, payload.department_id, 'Department');
  await ensureEntityExists(Location, payload.location_id, 'Location');
  return CostCenter.create({
    ...payload,
    code,
    name: normalizeText(payload.name),
  });
};

const listCostCenters = async ({ page, limit, search = '' } = {}) => {
  const pagination = parsePagination({ page, limit });
  const where = {};
  if (search) {
    where[Op.or] = [{ code: { [Op.like]: `%${String(search).trim()}%` } }, { name: { [Op.like]: `%${String(search).trim()}%` } }];
  }
  const { rows, count } = await CostCenter.findAndCountAll({
    where,
    include: [
      { model: Department, as: 'department', attributes: ['id', 'code', 'name'] },
      { model: Location, as: 'location', attributes: ['id', 'code', 'name'] },
    ],
    order: [['id', 'ASC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const updateCostCenter = async (id, payload) => {
  const costCenter = await ensureEntityExists(CostCenter, id, 'Cost center');
  if (payload.code && payload.code !== costCenter.code) {
    await assertUnique(CostCenter, { code: normalizeText(payload.code) }, 'Cost center code already exists.');
  }
  await ensureEntityExists(Department, payload.department_id, 'Department');
  await ensureEntityExists(Location, payload.location_id, 'Location');
  await costCenter.update({
    ...payload,
    code: payload.code ? normalizeText(payload.code) : costCenter.code,
    name: payload.name ? normalizeText(payload.name) : costCenter.name,
  });
  return costCenter;
};

const deleteCostCenter = async (id) => {
  const costCenter = await ensureEntityExists(CostCenter, id, 'Cost center');
  await ensureNoDependency(Employee, { cost_center_id: id }, 'Cannot delete cost center. It is linked to employees.');
  await ensureNoDependency(EmployeeJobHistory, { cost_center_id: id }, 'Cannot delete cost center. It is linked to employee job history.');
  await costCenter.destroy();
  return { message: 'Cost center deleted successfully.' };
};

const buildEmployeePayload = async (payload, existingEmployeeId = null) => {
  const normalized = { ...payload };

  if (typeof normalized.email !== 'undefined') {
    normalized.email = normalizeEmail(normalized.email);
  }
  if (typeof normalized.employee_code !== 'undefined') {
    normalized.employee_code = normalizeText(normalized.employee_code);
  }
  if (typeof normalized.first_name !== 'undefined') {
    normalized.first_name = normalizeText(normalized.first_name);
  }
  if (typeof normalized.last_name !== 'undefined') {
    normalized.last_name = normalizeText(normalized.last_name);
  }
  if (typeof normalized.employment_type !== 'undefined') {
    normalized.employment_type = normalizeText(normalized.employment_type);
  }
  if (typeof normalized.manager_employee_id !== 'undefined' && normalized.manager_employee_id !== null) {
    if (Number(normalized.manager_employee_id) === Number(existingEmployeeId)) {
      throw new AppError('Employee cannot report to self.', 400);
    }
    const manager = await Employee.findByPk(normalized.manager_employee_id);
    if (!manager) {
      throw new AppError('Manager employee not found. Create manager first or remove manager_employee_id.', 400);
    }
  }

  await ensureEntityExists(User, normalized.user_id, 'User');
  await ensureEntityExists(Department, normalized.department_id, 'Department');
  await ensureEntityExists(Designation, normalized.designation_id, 'Designation');
  await ensureEntityExists(Grade, normalized.grade_id, 'Grade');
  await ensureEntityExists(Location, normalized.location_id, 'Location');
  await ensureEntityExists(CostCenter, normalized.cost_center_id, 'Cost center');

  return normalized;
};

const createEmployee = async (payload) => {
  const transaction = await sequelize.transaction();
  try {
    const normalizedPayload = await buildEmployeePayload(payload);
    await assertUnique(Employee, { employee_code: normalizedPayload.employee_code }, 'employee_code already exists.', { transaction });
    await assertUnique(Employee, { email: normalizedPayload.email }, 'Employee email already exists.', { transaction });

    const employee = await Employee.create(normalizedPayload, { transaction });
    await EmployeeJobHistory.create(
      {
        employee_id: employee.id,
        effective_from: normalizedPayload.join_date,
        department_id: normalizedPayload.department_id || null,
        designation_id: normalizedPayload.designation_id || null,
        grade_id: normalizedPayload.grade_id || null,
        location_id: normalizedPayload.location_id || null,
        cost_center_id: normalizedPayload.cost_center_id || null,
        manager_employee_id: normalizedPayload.manager_employee_id || null,
        remarks: 'Initial assignment',
      },
      { transaction }
    );
    await transaction.commit();

    const withAssociations = await Employee.findByPk(employee.id, { include: includeEmployeeCore });
    return publicEmployee(withAssociations);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const listEmployees = async (query = {}) => {
  const pagination = parsePagination(query);
  const where = {};

  if (query.department_id) {
    where.department_id = Number(query.department_id);
  }
  if (query.location_id) {
    where.location_id = Number(query.location_id);
  }
  if (query.status) {
    where.status = String(query.status).trim().toLowerCase();
  }
  if (query.manager_employee_id) {
    where.manager_employee_id = Number(query.manager_employee_id);
  }
  if (query.search) {
    const s = String(query.search).trim();
    where[Op.or] = [
      { employee_code: { [Op.like]: `%${s}%` } },
      { first_name: { [Op.like]: `%${s}%` } },
      { last_name: { [Op.like]: `%${s}%` } },
      { email: { [Op.like]: `%${s}%` } },
    ];
  }

  const { rows, count } = await Employee.findAndCountAll({
    where,
    include: includeEmployeeCore,
    order: [['id', 'ASC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });

  return listWrapper(
    rows.map((employee) => publicEmployee(employee)),
    count,
    pagination.page,
    pagination.limit
  );
};

const getEmployeeById = async (id) => {
  const employee = await Employee.findByPk(id, {
    include: [
      ...includeEmployeeCore,
      {
        model: EmployeeDocument,
        as: 'documents',
        where: { is_deleted: false },
        required: false,
      },
    ],
    order: [[{ model: EmployeeDocument, as: 'documents' }, 'id', 'DESC']],
  });
  if (!employee) {
    throw new AppError('Employee not found.', 404);
  }
  return {
    ...publicEmployee(employee),
    documents: employee.documents || [],
  };
};

const updateEmployee = async (id, payload) => {
  const transaction = await sequelize.transaction();
  try {
    const employee = await ensureEntityExists(Employee, id, 'Employee', { transaction });
    const normalizedPayload = await buildEmployeePayload(payload, id);

    if (normalizedPayload.employee_code && normalizedPayload.employee_code !== employee.employee_code) {
      await assertUnique(Employee, { employee_code: normalizedPayload.employee_code }, 'employee_code already exists.', { transaction });
    }
    if (normalizedPayload.email && normalizedPayload.email !== employee.email) {
      await assertUnique(Employee, { email: normalizedPayload.email }, 'Employee email already exists.', { transaction });
    }

    await employee.update(normalizedPayload, { transaction });
    await transaction.commit();

    const updated = await Employee.findByPk(id, { include: includeEmployeeCore });
    return publicEmployee(updated);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const updateEmployeeStatus = async (id, status) => {
  const employee = await ensureEntityExists(Employee, id, 'Employee');
  const normalizedStatus = String(status).trim().toLowerCase();
  employee.status = normalizedStatus;
  employee.is_active = normalizedStatus === 'active';
  await employee.save();
  return publicEmployee(await Employee.findByPk(id, { include: includeEmployeeCore }));
};

const listEmployeeJobHistory = async (employeeId) => {
  await ensureEntityExists(Employee, employeeId, 'Employee');
  const history = await EmployeeJobHistory.findAll({
    where: { employee_id: employeeId },
    include: [
      { model: Department, as: 'department', attributes: ['id', 'code', 'name'] },
      { model: Designation, as: 'designation', attributes: ['id', 'code', 'title'] },
      { model: Grade, as: 'grade', attributes: ['id', 'code', 'name'] },
      { model: Location, as: 'location', attributes: ['id', 'code', 'name'] },
      { model: CostCenter, as: 'cost_center', attributes: ['id', 'code', 'name'] },
      { model: Employee, as: 'manager', attributes: ['id', 'employee_code', 'first_name', 'last_name'] },
    ],
    order: [['effective_from', 'DESC'], ['id', 'DESC']],
  });
  return history;
};

const addEmployeeJobHistory = async (employeeId, payload) => {
  await ensureEntityExists(Employee, employeeId, 'Employee');
  await ensureEntityExists(Department, payload.department_id, 'Department');
  await ensureEntityExists(Designation, payload.designation_id, 'Designation');
  await ensureEntityExists(Grade, payload.grade_id, 'Grade');
  await ensureEntityExists(Location, payload.location_id, 'Location');
  await ensureEntityExists(CostCenter, payload.cost_center_id, 'Cost center');
  if (payload.manager_employee_id && Number(payload.manager_employee_id) === Number(employeeId)) {
    throw new AppError('Employee cannot report to self.', 400);
  }
  if (payload.manager_employee_id) {
    const manager = await Employee.findByPk(payload.manager_employee_id);
    if (!manager) {
      throw new AppError('Manager employee not found. Add valid manager_employee_id or keep it null.', 400);
    }
  }

  const history = await EmployeeJobHistory.create({
    employee_id: employeeId,
    effective_from: payload.effective_from,
    effective_to: payload.effective_to || null,
    department_id: payload.department_id || null,
    designation_id: payload.designation_id || null,
    grade_id: payload.grade_id || null,
    location_id: payload.location_id || null,
    cost_center_id: payload.cost_center_id || null,
    manager_employee_id: payload.manager_employee_id || null,
    remarks: payload.remarks ? normalizeText(payload.remarks) : null,
  });

  return history;
};

const addEmployeeDocument = async ({ employeeId, actorUserId, payload }) => {
  await ensureEntityExists(Employee, employeeId, 'Employee');
  const document = await EmployeeDocument.create({
    employee_id: employeeId,
    document_type: normalizeText(payload.document_type),
    document_name: normalizeText(payload.document_name),
    file_url: normalizeText(payload.file_url),
    version_no: payload.version_no || 1,
    issue_date: payload.issue_date || null,
    expiry_date: payload.expiry_date || null,
    is_verified: Boolean(payload.is_verified),
    verified_by_user_id: payload.is_verified ? actorUserId : null,
    verified_at: payload.is_verified ? new Date() : null,
    metadata_json: payload.metadata_json || null,
  });
  return document;
};

const listEmployeeDocuments = async (employeeId) => {
  await ensureEntityExists(Employee, employeeId, 'Employee');
  return EmployeeDocument.findAll({
    where: { employee_id: employeeId, is_deleted: false },
    order: [['id', 'DESC']],
  });
};

const updateEmployeeDocument = async ({ employeeId, documentId, actorUserId, payload }) => {
  await ensureEntityExists(Employee, employeeId, 'Employee');
  const document = await EmployeeDocument.findOne({
    where: { id: documentId, employee_id: employeeId, is_deleted: false },
  });
  if (!document) {
    throw new AppError('Document not found.', 404);
  }

  const updates = { ...payload };
  if (typeof updates.document_type !== 'undefined') {
    updates.document_type = normalizeText(updates.document_type);
  }
  if (typeof updates.document_name !== 'undefined') {
    updates.document_name = normalizeText(updates.document_name);
  }
  if (typeof updates.file_url !== 'undefined') {
    updates.file_url = normalizeText(updates.file_url);
  }
  if (typeof updates.is_verified === 'boolean') {
    updates.verified_by_user_id = updates.is_verified ? actorUserId : null;
    updates.verified_at = updates.is_verified ? new Date() : null;
  }

  await document.update(updates);
  return document;
};

const deleteEmployeeDocument = async ({ employeeId, documentId }) => {
  await ensureEntityExists(Employee, employeeId, 'Employee');
  const document = await EmployeeDocument.findOne({
    where: { id: documentId, employee_id: employeeId, is_deleted: false },
  });
  if (!document) {
    throw new AppError('Document not found.', 404);
  }
  document.is_deleted = true;
  await document.save();
  return { message: 'Document deleted successfully.' };
};

const listExpiringDocuments = async ({ days = 30 } = {}) => {
  const safeDays = Math.max(1, Number(days) || 30);
  const endDate = new Date(Date.now() + safeDays * 24 * 60 * 60 * 1000);
  return EmployeeDocument.findAll({
    where: {
      is_deleted: false,
      expiry_date: {
        [Op.ne]: null,
        [Op.between]: [new Date(), endDate],
      },
    },
    include: [
      {
        model: Employee,
        as: 'employee',
        attributes: ['id', 'employee_code', 'first_name', 'last_name', 'email'],
      },
    ],
    order: [['expiry_date', 'ASC']],
  });
};

module.exports = {
  createLocation,
  listLocations,
  updateLocation,
  deleteLocation,
  createDepartment,
  listDepartments,
  updateDepartment,
  deleteDepartment,
  createDesignation,
  listDesignations,
  updateDesignation,
  deleteDesignation,
  createGrade,
  listGrades,
  updateGrade,
  deleteGrade,
  createCostCenter,
  listCostCenters,
  updateCostCenter,
  deleteCostCenter,
  createEmployee,
  listEmployees,
  getEmployeeById,
  updateEmployee,
  updateEmployeeStatus,
  listEmployeeJobHistory,
  addEmployeeJobHistory,
  addEmployeeDocument,
  listEmployeeDocuments,
  updateEmployeeDocument,
  deleteEmployeeDocument,
  listExpiringDocuments,
};
