'use strict';

const { Op } = require('sequelize');

const AppError = require('../../../utils/app-error');
const { Employee } = require('../../core-hr/models');
const {
  sequelize,
  PayComponent,
  EmployeeSalaryStructure,
  PayrollRun,
  PayrollRunEmployee,
  PayrollRunLineItem,
  EmployeePfConfig,
  EmployeeEsiConfig,
  EmployeeTaxDeclaration,
} = require('../models');

const normalizeText = (v) => (typeof v === 'string' ? v.trim() : v);
const parsePagination = ({ page = 1, limit = 10 } = {}) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  return { page: safePage, limit: safeLimit, offset: (safePage - 1) * safeLimit };
};
const listWrapper = (items, count, page, limit) => ({
  items,
  pagination: { page, limit, total: count, total_pages: Math.ceil(count / limit) },
});

const ensureExists = async (Model, id, label) => {
  const row = await Model.findByPk(id);
  if (!row) throw new AppError(`${label} not found.`, 404);
  return row;
};

const createPayComponent = async (payload) => {
  const code = normalizeText(payload.code);
  const existing = await PayComponent.findOne({ where: { code } });
  if (existing) throw new AppError('Pay component code already exists.', 409);
  const type = normalizeText(payload.type);
  if (!['earning', 'deduction'].includes(type)) throw new AppError('type must be earning or deduction.', 400);
  return PayComponent.create({
    code,
    name: normalizeText(payload.name),
    type,
    is_statutory: Boolean(payload.is_statutory),
    taxable: payload.taxable !== false,
    default_percent: payload.default_percent != null ? Number(payload.default_percent) : null,
    is_active: payload.is_active !== false,
  });
};

const listPayComponents = async (query = {}) => {
  const pagination = parsePagination(query);
  const where = {};
  if (query.type) where.type = String(query.type).trim().toLowerCase();
  if (query.is_active !== undefined) where.is_active = Boolean(query.is_active);
  const { rows, count } = await PayComponent.findAndCountAll({
    where,
    order: [['id', 'ASC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const updatePayComponent = async (id, payload) => {
  const comp = await ensureExists(PayComponent, id, 'Pay component');
  if (payload.code && payload.code !== comp.code) {
    const existing = await PayComponent.findOne({ where: { code: normalizeText(payload.code) } });
    if (existing) throw new AppError('Pay component code already exists.', 409);
  }
  if (payload.type && !['earning', 'deduction'].includes(normalizeText(payload.type)))
    throw new AppError('type must be earning or deduction.', 400);
  await comp.update({
    ...payload,
    code: payload.code ? normalizeText(payload.code) : comp.code,
    name: payload.name ? normalizeText(payload.name) : comp.name,
  });
  return comp;
};

const deletePayComponent = async (id) => {
  const comp = await ensureExists(PayComponent, id, 'Pay component');
  const salaryStructureCount = await EmployeeSalaryStructure.count({ where: { component_id: id } });
  if (salaryStructureCount > 0) {
    throw new AppError('Cannot delete pay component. It is linked to employee salary structures.', 409);
  }
  const payrollLineItemCount = await PayrollRunLineItem.count({ where: { component_id: id } });
  if (payrollLineItemCount > 0) {
    throw new AppError('Cannot delete pay component. It is linked to processed payroll line items.', 409);
  }
  await comp.destroy();
  return { message: 'Pay component deleted successfully.' };
};

const createEmployeeSalaryStructure = async (payload) => {
  await ensureExists(Employee, payload.employee_id, 'Employee');
  await ensureExists(PayComponent, payload.component_id, 'Pay component');
  const effectiveFrom = payload.effective_from;
  const amount = Number(payload.amount);
  if (Number.isNaN(amount) || amount < 0) throw new AppError('amount must be a non-negative number.', 400);
  return EmployeeSalaryStructure.create({
    employee_id: payload.employee_id,
    component_id: payload.component_id,
    amount,
    effective_from: effectiveFrom,
    effective_to: payload.effective_to || null,
  });
};

const listEmployeeSalaryStructures = async (employeeId, query = {}) => {
  await ensureExists(Employee, employeeId, 'Employee');
  const where = { employee_id: employeeId };
  if (query.as_of) {
    const d = query.as_of;
    where[Op.and] = [
      { effective_from: { [Op.lte]: d } },
      { [Op.or]: [{ effective_to: null }, { effective_to: { [Op.gte]: d } }] },
    ];
  }
  const rows = await EmployeeSalaryStructure.findAll({
    where,
    include: [{ model: PayComponent, as: 'component', attributes: ['id', 'code', 'name', 'type'] }],
    order: [['effective_from', 'DESC']],
  });
  return rows;
};

const createPayrollRun = async (payload) => {
  const month = Number(payload.month);
  const year = Number(payload.year);
  if (month < 1 || month > 12) throw new AppError('month must be 1-12.', 400);
  const runDate = payload.run_date || `${year}-${String(month).padStart(2, '0')}-01`;
  const existing = await PayrollRun.findOne({ where: { month, year } });
  if (existing) throw new AppError('Payroll run for this month/year already exists.', 409);
  return PayrollRun.create({
    month,
    year,
    status: 'draft',
    run_date: runDate,
  });
};

const getEffectiveSalaryForMonth = async (employeeId, year, month) => {
  const asOf = `${year}-${String(month).padStart(2, '0')}-01`;
  const structures = await EmployeeSalaryStructure.findAll({
    where: {
      employee_id: employeeId,
      effective_from: { [Op.lte]: asOf },
      [Op.or]: [{ effective_to: null }, { effective_to: { [Op.gte]: asOf } }],
    },
    include: [{ model: PayComponent, as: 'component', where: { is_active: true }, required: true }],
  });
  const earnings = [];
  const deductions = [];
  for (const s of structures) {
    const item = { component_id: s.component_id, component_type: s.component.type, amount: Number(s.amount) };
    if (s.component.type === 'earning') earnings.push(item);
    else deductions.push(item);
  }
  return { earnings, deductions };
};

const calculatePayrollRun = async (payrollRunId) => {
  const run = await ensureExists(PayrollRun, payrollRunId, 'Payroll run');
  if (run.status !== 'draft') throw new AppError('Only draft payroll run can be calculated.', 400);

  const employees = await Employee.findAll({
    where: { is_active: true, status: 'active' },
    attributes: ['id'],
  });

  const transaction = await sequelize.transaction();
  try {
    for (const emp of employees) {
      const { earnings, deductions } = await getEffectiveSalaryForMonth(emp.id, run.year, run.month);
      const gross = earnings.reduce((s, e) => s + e.amount, 0);
      const totalDed = deductions.reduce((s, d) => s + d.amount, 0);
      const net = gross - totalDed;

      const [pre] = await PayrollRunEmployee.findOrCreate({
        where: { payroll_run_id: payrollRunId, employee_id: emp.id },
        defaults: {
          payroll_run_id: payrollRunId,
          employee_id: emp.id,
          working_days: 0,
          present_days: 0,
          gross_earnings: 0,
          total_deductions: 0,
          net_pay: 0,
          status: 'calculated',
        },
        transaction,
      });

      pre.working_days = 30;
      pre.present_days = 30;
      pre.gross_earnings = gross;
      pre.total_deductions = totalDed;
      pre.net_pay = net;
      pre.status = 'calculated';
      await pre.save({ transaction });

      await PayrollRunLineItem.destroy({ where: { payroll_run_employee_id: pre.id }, transaction });
      for (const e of earnings) {
        await PayrollRunLineItem.create(
          {
            payroll_run_employee_id: pre.id,
            component_id: e.component_id,
            amount: e.amount,
            component_type: 'earning',
          },
          { transaction }
        );
      }
      for (const d of deductions) {
        await PayrollRunLineItem.create(
          {
            payroll_run_employee_id: pre.id,
            component_id: d.component_id,
            amount: d.amount,
            component_type: 'deduction',
          },
          { transaction }
        );
      }
    }
    await transaction.commit();
  } catch (err) {
    await transaction.rollback();
    throw err;
  }

  return PayrollRun.findByPk(payrollRunId, {
    include: [{ model: PayrollRunEmployee, as: 'run_employees', include: [{ model: Employee, as: 'employee', attributes: ['id', 'employee_code', 'first_name', 'last_name', 'email'] }] }],
  });
};

const finalizePayrollRun = async (payrollRunId) => {
  const run = await ensureExists(PayrollRun, payrollRunId, 'Payroll run');
  if (run.status !== 'draft') throw new AppError('Only draft run can be finalized.', 400);
  run.status = 'finalized';
  run.finalized_at = new Date();
  await run.save();
  return run;
};

const listPayrollRuns = async (query = {}) => {
  const pagination = parsePagination(query);
  const where = {};
  if (query.year) where.year = Number(query.year);
  if (query.status) where.status = String(query.status).trim().toLowerCase();
  const { rows, count } = await PayrollRun.findAndCountAll({
    where,
    order: [['year', 'DESC'], ['month', 'DESC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const getPayrollRunById = async (id) => {
  const run = await PayrollRun.findByPk(id, {
    include: [
      {
        model: PayrollRunEmployee,
        as: 'run_employees',
        include: [
          { model: Employee, as: 'employee', attributes: ['id', 'employee_code', 'first_name', 'last_name', 'email'] },
          { model: PayrollRunLineItem, as: 'line_items', include: [{ model: PayComponent, as: 'component', attributes: ['id', 'code', 'name', 'type'] }] },
        ],
      },
    ],
  });
  if (!run) throw new AppError('Payroll run not found.', 404);
  return run;
};

const listPayslips = async (payrollRunId, query = {}) => {
  await ensureExists(PayrollRun, payrollRunId, 'Payroll run');
  const pagination = parsePagination(query);
  const { rows, count } = await PayrollRunEmployee.findAndCountAll({
    where: { payroll_run_id: payrollRunId },
    include: [
      { model: Employee, as: 'employee', attributes: ['id', 'employee_code', 'first_name', 'last_name', 'email'] },
      { model: PayrollRunLineItem, as: 'line_items', include: [{ model: PayComponent, as: 'component', attributes: ['id', 'code', 'name', 'type'] }] },
    ],
    order: [['id', 'ASC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const getPayslipByEmployeeAndRun = async (payrollRunId, employeeId) => {
  await ensureExists(PayrollRun, payrollRunId, 'Payroll run');
  await ensureExists(Employee, employeeId, 'Employee');
  const row = await PayrollRunEmployee.findOne({
    where: { payroll_run_id: payrollRunId, employee_id: employeeId },
    include: [
      { model: Employee, as: 'employee' },
      { model: PayrollRunLineItem, as: 'line_items', include: [{ model: PayComponent, as: 'component' }] },
    ],
  });
  if (!row) throw new AppError('Payslip not found for this run and employee.', 404);
  return row;
};

const getSalaryRegister = async (payrollRunId) => {
  const run = await ensureExists(PayrollRun, payrollRunId, 'Payroll run');
  const rows = await PayrollRunEmployee.findAll({
    where: { payroll_run_id: payrollRunId },
    include: [
      { model: Employee, as: 'employee', attributes: ['id', 'employee_code', 'first_name', 'last_name', 'email'] },
      { model: PayrollRunLineItem, as: 'line_items', include: [{ model: PayComponent, as: 'component', attributes: ['id', 'code', 'name', 'type'] }] },
    ],
    order: [['id', 'ASC']],
  });
  return { payroll_run: run, items: rows };
};

const getOrCreatePfConfig = async (employeeId) => {
  await ensureExists(Employee, employeeId, 'Employee');
  let config = await EmployeePfConfig.findOne({ where: { employee_id: employeeId } });
  if (!config) config = await EmployeePfConfig.create({ employee_id: employeeId });
  return config;
};

const updatePfConfig = async (employeeId, payload) => {
  const config = await getOrCreatePfConfig(employeeId);
  await config.update({
    uan: payload.uan !== undefined ? payload.uan : config.uan,
    pf_number: payload.pf_number !== undefined ? payload.pf_number : config.pf_number,
    voluntary_pf_percent: payload.voluntary_pf_percent !== undefined ? payload.voluntary_pf_percent : config.voluntary_pf_percent,
    is_active: payload.is_active !== undefined ? payload.is_active : config.is_active,
  });
  return config;
};

const getOrCreateEsiConfig = async (employeeId) => {
  await ensureExists(Employee, employeeId, 'Employee');
  let config = await EmployeeEsiConfig.findOne({ where: { employee_id: employeeId } });
  if (!config) config = await EmployeeEsiConfig.create({ employee_id: employeeId });
  return config;
};

const updateEsiConfig = async (employeeId, payload) => {
  const config = await getOrCreateEsiConfig(employeeId);
  await config.update({
    esi_number: payload.esi_number !== undefined ? payload.esi_number : config.esi_number,
    is_active: payload.is_active !== undefined ? payload.is_active : config.is_active,
  });
  return config;
};

const upsertTaxDeclaration = async (payload) => {
  await ensureExists(Employee, payload.employee_id, 'Employee');
  const [decl, created] = await EmployeeTaxDeclaration.findOrCreate({
    where: { employee_id: payload.employee_id, financial_year: payload.financial_year },
    defaults: {
      employee_id: payload.employee_id,
      financial_year: payload.financial_year,
      section_80c: payload.section_80c ?? 0,
      hra_exemption: payload.hra_exemption ?? 0,
      other_exemptions_json: payload.other_exemptions_json ?? null,
    },
  });
  if (!created) {
    await decl.update({
      section_80c: payload.section_80c !== undefined ? payload.section_80c : decl.section_80c,
      hra_exemption: payload.hra_exemption !== undefined ? payload.hra_exemption : decl.hra_exemption,
      other_exemptions_json: payload.other_exemptions_json !== undefined ? payload.other_exemptions_json : decl.other_exemptions_json,
    });
  }
  return decl;
};

const getTaxDeclaration = async (employeeId, financialYear) => {
  await ensureExists(Employee, employeeId, 'Employee');
  const decl = await EmployeeTaxDeclaration.findOne({
    where: { employee_id: employeeId, financial_year: financialYear },
  });
  return decl;
};

module.exports = {
  createPayComponent,
  listPayComponents,
  updatePayComponent,
  deletePayComponent,
  createEmployeeSalaryStructure,
  listEmployeeSalaryStructures,
  createPayrollRun,
  calculatePayrollRun,
  finalizePayrollRun,
  listPayrollRuns,
  getPayrollRunById,
  listPayslips,
  getPayslipByEmployeeAndRun,
  getSalaryRegister,
  getOrCreatePfConfig,
  updatePfConfig,
  getOrCreateEsiConfig,
  updateEsiConfig,
  upsertTaxDeclaration,
  getTaxDeclaration,
};
