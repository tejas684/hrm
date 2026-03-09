'use strict';

const payrollService = require('../services/payroll.service');

const createPayComponent = async (req, res, next) => {
  try {
    const data = await payrollService.createPayComponent(req.body);
    return res.status(201).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const listPayComponents = async (req, res, next) => {
  try {
    const data = await payrollService.listPayComponents(req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const updatePayComponent = async (req, res, next) => {
  try {
    const data = await payrollService.updatePayComponent(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const deletePayComponent = async (req, res, next) => {
  try {
    const data = await payrollService.deletePayComponent(Number(req.params.id));
    return res.status(200).json({ success: true, ...data });
  } catch (e) {
    return next(e);
  }
};

const createEmployeeSalaryStructure = async (req, res, next) => {
  try {
    const payload = { ...req.body, employee_id: req.body.employee_id || Number(req.params.employeeId) };
    const data = await payrollService.createEmployeeSalaryStructure(payload);
    return res.status(201).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const listEmployeeSalaryStructures = async (req, res, next) => {
  try {
    const data = await payrollService.listEmployeeSalaryStructures(Number(req.params.employeeId), req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const createPayrollRun = async (req, res, next) => {
  try {
    const data = await payrollService.createPayrollRun(req.body);
    return res.status(201).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const calculatePayrollRun = async (req, res, next) => {
  try {
    const data = await payrollService.calculatePayrollRun(Number(req.params.id));
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const finalizePayrollRun = async (req, res, next) => {
  try {
    const data = await payrollService.finalizePayrollRun(Number(req.params.id));
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const listPayrollRuns = async (req, res, next) => {
  try {
    const data = await payrollService.listPayrollRuns(req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const getPayrollRunById = async (req, res, next) => {
  try {
    const data = await payrollService.getPayrollRunById(Number(req.params.id));
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const listPayslips = async (req, res, next) => {
  try {
    const data = await payrollService.listPayslips(Number(req.params.id), req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const getPayslipByEmployeeAndRun = async (req, res, next) => {
  try {
    const data = await payrollService.getPayslipByEmployeeAndRun(Number(req.params.id), Number(req.params.employeeId));
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const getSalaryRegister = async (req, res, next) => {
  try {
    const data = await payrollService.getSalaryRegister(Number(req.params.id));
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const getPfConfig = async (req, res, next) => {
  try {
    const data = await payrollService.getOrCreatePfConfig(Number(req.params.employeeId));
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const updatePfConfig = async (req, res, next) => {
  try {
    const data = await payrollService.updatePfConfig(Number(req.params.employeeId), req.body);
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const getEsiConfig = async (req, res, next) => {
  try {
    const data = await payrollService.getOrCreateEsiConfig(Number(req.params.employeeId));
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const updateEsiConfig = async (req, res, next) => {
  try {
    const data = await payrollService.updateEsiConfig(Number(req.params.employeeId), req.body);
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const upsertTaxDeclaration = async (req, res, next) => {
  try {
    const data = await payrollService.upsertTaxDeclaration(req.body);
    return res.status(200).json({ success: true, data });
  } catch (e) {
    return next(e);
  }
};

const getTaxDeclaration = async (req, res, next) => {
  try {
    const data = await payrollService.getTaxDeclaration(Number(req.params.employeeId), req.query.financial_year);
    return res.status(200).json({ success: true, data: data || null });
  } catch (e) {
    return next(e);
  }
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
  getPfConfig,
  updatePfConfig,
  getEsiConfig,
  updateEsiConfig,
  upsertTaxDeclaration,
  getTaxDeclaration,
};
