'use strict';

const express = require('express');
const authMiddleware = require('../../../middleware/auth.middleware');
const { requirePermission } = require('../../../middleware/rbac.middleware');
const auditMiddleware = require('../../../middleware/audit.middleware');
const controller = require('../controllers/payroll.controller');
const {
  validateIdParam,
  validateEmployeeIdParam,
  validateCreatePayComponent,
  validateUpdatePayComponent,
  validateCreateSalaryStructure,
  validateCreatePayrollRun,
  validateTaxDeclaration,
} = require('../validators/payroll.validator');

const router = express.Router();

router.post(
  '/pay-components',
  authMiddleware,
  requirePermission('MANAGE_PAY_COMPONENTS'),
  validateCreatePayComponent,
  auditMiddleware('CREATE_PAY_COMPONENT', 'PayComponent', (req) => req.body.code),
  controller.createPayComponent
);
router.get('/pay-components', authMiddleware, requirePermission('VIEW_PAYROLL'), controller.listPayComponents);
router.patch(
  '/pay-components/:id',
  authMiddleware,
  requirePermission('MANAGE_PAY_COMPONENTS'),
  validateIdParam,
  validateUpdatePayComponent,
  auditMiddleware('UPDATE_PAY_COMPONENT', 'PayComponent', (req) => req.params.id),
  controller.updatePayComponent
);
router.delete(
  '/pay-components/:id',
  authMiddleware,
  requirePermission('MANAGE_PAY_COMPONENTS'),
  validateIdParam,
  auditMiddleware('DELETE_PAY_COMPONENT', 'PayComponent', (req) => req.params.id),
  controller.deletePayComponent
);

router.post(
  '/employees/:employeeId/salary-structure',
  authMiddleware,
  requirePermission('MANAGE_SALARY_STRUCTURE'),
  validateEmployeeIdParam,
  validateCreateSalaryStructure,
  auditMiddleware('CREATE_SALARY_STRUCTURE', 'EmployeeSalaryStructure', (req) => req.params.employeeId),
  controller.createEmployeeSalaryStructure
);
router.get(
  '/employees/:employeeId/salary-structure',
  authMiddleware,
  requirePermission('VIEW_PAYROLL'),
  validateEmployeeIdParam,
  controller.listEmployeeSalaryStructures
);

router.post(
  '/payroll-runs',
  authMiddleware,
  requirePermission('RUN_PAYROLL'),
  validateCreatePayrollRun,
  auditMiddleware('CREATE_PAYROLL_RUN', 'PayrollRun', (req) => `${req.body.year}-${req.body.month}`),
  controller.createPayrollRun
);
router.get('/payroll-runs', authMiddleware, requirePermission('VIEW_PAYROLL'), controller.listPayrollRuns);
router.get('/payroll-runs/:id', authMiddleware, requirePermission('VIEW_PAYROLL'), validateIdParam, controller.getPayrollRunById);
router.post(
  '/payroll-runs/:id/calculate',
  authMiddleware,
  requirePermission('RUN_PAYROLL'),
  validateIdParam,
  auditMiddleware('CALCULATE_PAYROLL_RUN', 'PayrollRun', (req) => req.params.id),
  controller.calculatePayrollRun
);
router.patch(
  '/payroll-runs/:id/finalize',
  authMiddleware,
  requirePermission('RUN_PAYROLL'),
  validateIdParam,
  auditMiddleware('FINALIZE_PAYROLL_RUN', 'PayrollRun', (req) => req.params.id),
  controller.finalizePayrollRun
);

router.get('/payroll-runs/:id/payslips', authMiddleware, requirePermission('VIEW_PAYROLL'), validateIdParam, controller.listPayslips);
router.get(
  '/payroll-runs/:id/payslips/:employeeId',
  authMiddleware,
  requirePermission('VIEW_PAYROLL'),
  validateIdParam,
  validateEmployeeIdParam,
  controller.getPayslipByEmployeeAndRun
);
router.get('/payroll-runs/:id/salary-register', authMiddleware, requirePermission('VIEW_PAYROLL'), validateIdParam, controller.getSalaryRegister);

router.get('/employees/:employeeId/pf-config', authMiddleware, requirePermission('MANAGE_STATUTORY_CONFIG'), validateEmployeeIdParam, controller.getPfConfig);
router.patch(
  '/employees/:employeeId/pf-config',
  authMiddleware,
  requirePermission('MANAGE_STATUTORY_CONFIG'),
  validateEmployeeIdParam,
  controller.updatePfConfig
);
router.get('/employees/:employeeId/esi-config', authMiddleware, requirePermission('MANAGE_STATUTORY_CONFIG'), validateEmployeeIdParam, controller.getEsiConfig);
router.patch(
  '/employees/:employeeId/esi-config',
  authMiddleware,
  requirePermission('MANAGE_STATUTORY_CONFIG'),
  validateEmployeeIdParam,
  controller.updateEsiConfig
);

router.post('/tax-declarations', authMiddleware, requirePermission('MANAGE_STATUTORY_CONFIG'), validateTaxDeclaration, controller.upsertTaxDeclaration);
router.get(
  '/employees/:employeeId/tax-declarations',
  authMiddleware,
  requirePermission('VIEW_PAYROLL'),
  validateEmployeeIdParam,
  controller.getTaxDeclaration
);

module.exports = router;
