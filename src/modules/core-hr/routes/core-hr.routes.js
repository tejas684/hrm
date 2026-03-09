'use strict';

const express = require('express');

const authMiddleware = require('../../../middleware/auth.middleware');
const { requirePermission } = require('../../../middleware/rbac.middleware');
const auditMiddleware = require('../../../middleware/audit.middleware');
const coreHrController = require('../controllers/core-hr.controller');
const {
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
} = require('../validators/core-hr.validator');

const router = express.Router();

router.post(
  '/locations',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateCreateLocation,
  auditMiddleware('CREATE_LOCATION', 'Location', (req) => req.body.code),
  coreHrController.createLocation
);
router.get('/locations', authMiddleware, requirePermission('VIEW_ORG_STRUCTURE'), coreHrController.listLocations);
router.patch(
  '/locations/:id',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateIdParam,
  validateUpdateLocation,
  auditMiddleware('UPDATE_LOCATION', 'Location', (req) => req.params.id),
  coreHrController.updateLocation
);
router.delete(
  '/locations/:id',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateIdParam,
  auditMiddleware('DELETE_LOCATION', 'Location', (req) => req.params.id),
  coreHrController.deleteLocation
);

router.post(
  '/departments',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateCreateDepartment,
  auditMiddleware('CREATE_DEPARTMENT', 'Department', (req) => req.body.code),
  coreHrController.createDepartment
);
router.get('/departments', authMiddleware, requirePermission('VIEW_ORG_STRUCTURE'), coreHrController.listDepartments);
router.patch(
  '/departments/:id',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateIdParam,
  validateUpdateDepartment,
  auditMiddleware('UPDATE_DEPARTMENT', 'Department', (req) => req.params.id),
  coreHrController.updateDepartment
);
router.delete(
  '/departments/:id',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateIdParam,
  auditMiddleware('DELETE_DEPARTMENT', 'Department', (req) => req.params.id),
  coreHrController.deleteDepartment
);

router.post(
  '/designations',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateCreateDesignation,
  auditMiddleware('CREATE_DESIGNATION', 'Designation', (req) => req.body.code),
  coreHrController.createDesignation
);
router.get('/designations', authMiddleware, requirePermission('VIEW_ORG_STRUCTURE'), coreHrController.listDesignations);
router.patch(
  '/designations/:id',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateIdParam,
  validateUpdateMaster,
  auditMiddleware('UPDATE_DESIGNATION', 'Designation', (req) => req.params.id),
  coreHrController.updateDesignation
);
router.delete(
  '/designations/:id',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateIdParam,
  auditMiddleware('DELETE_DESIGNATION', 'Designation', (req) => req.params.id),
  coreHrController.deleteDesignation
);

router.post(
  '/grades',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateCreateGrade,
  auditMiddleware('CREATE_GRADE', 'Grade', (req) => req.body.code),
  coreHrController.createGrade
);
router.get('/grades', authMiddleware, requirePermission('VIEW_ORG_STRUCTURE'), coreHrController.listGrades);
router.patch(
  '/grades/:id',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateIdParam,
  validateUpdateMaster,
  auditMiddleware('UPDATE_GRADE', 'Grade', (req) => req.params.id),
  coreHrController.updateGrade
);
router.delete(
  '/grades/:id',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateIdParam,
  auditMiddleware('DELETE_GRADE', 'Grade', (req) => req.params.id),
  coreHrController.deleteGrade
);

router.post(
  '/cost-centers',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateCreateCostCenter,
  auditMiddleware('CREATE_COST_CENTER', 'CostCenter', (req) => req.body.code),
  coreHrController.createCostCenter
);
router.get('/cost-centers', authMiddleware, requirePermission('VIEW_ORG_STRUCTURE'), coreHrController.listCostCenters);
router.patch(
  '/cost-centers/:id',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateIdParam,
  validateUpdateMaster,
  auditMiddleware('UPDATE_COST_CENTER', 'CostCenter', (req) => req.params.id),
  coreHrController.updateCostCenter
);
router.delete(
  '/cost-centers/:id',
  authMiddleware,
  requirePermission('MANAGE_ORG_STRUCTURE'),
  validateIdParam,
  auditMiddleware('DELETE_COST_CENTER', 'CostCenter', (req) => req.params.id),
  coreHrController.deleteCostCenter
);

router.post(
  '/employees',
  authMiddleware,
  requirePermission('CREATE_EMPLOYEE'),
  validateCreateEmployee,
  auditMiddleware('CREATE_EMPLOYEE', 'Employee', (req) => req.body.employee_code),
  coreHrController.createEmployee
);
router.get('/employees', authMiddleware, requirePermission('VIEW_EMPLOYEE'), coreHrController.listEmployees);
router.get('/employees/:id', authMiddleware, requirePermission('VIEW_EMPLOYEE'), validateEmployeeIdParam, coreHrController.getEmployeeById);
router.patch(
  '/employees/:id',
  authMiddleware,
  requirePermission('UPDATE_EMPLOYEE'),
  validateEmployeeIdParam,
  validateUpdateEmployee,
  auditMiddleware('UPDATE_EMPLOYEE', 'Employee', (req) => req.params.id),
  coreHrController.updateEmployee
);
router.patch(
  '/employees/:id/status',
  authMiddleware,
  requirePermission('MANAGE_EMPLOYEE_STATUS'),
  validateEmployeeIdParam,
  validateUpdateEmployeeStatus,
  auditMiddleware('UPDATE_EMPLOYEE_STATUS', 'Employee', (req) => req.params.id),
  coreHrController.updateEmployeeStatus
);
router.get(
  '/employees/:id/job-history',
  authMiddleware,
  requirePermission('VIEW_EMPLOYEE'),
  validateEmployeeIdParam,
  coreHrController.listEmployeeJobHistory
);
router.post(
  '/employees/:id/job-history',
  authMiddleware,
  requirePermission('UPDATE_EMPLOYEE'),
  validateEmployeeIdParam,
  validateCreateJobHistory,
  auditMiddleware('CREATE_EMPLOYEE_JOB_HISTORY', 'Employee', (req) => req.params.id),
  coreHrController.addEmployeeJobHistory
);

router.post(
  '/employees/:id/documents',
  authMiddleware,
  requirePermission('MANAGE_EMPLOYEE_DOCUMENT'),
  validateEmployeeIdParam,
  validateCreateEmployeeDocument,
  auditMiddleware('CREATE_EMPLOYEE_DOCUMENT', 'Employee', (req) => req.params.id),
  coreHrController.addEmployeeDocument
);
router.get(
  '/employees/:id/documents',
  authMiddleware,
  requirePermission('VIEW_EMPLOYEE_DOCUMENT'),
  validateEmployeeIdParam,
  coreHrController.listEmployeeDocuments
);
router.patch(
  '/employees/:id/documents/:documentId',
  authMiddleware,
  requirePermission('MANAGE_EMPLOYEE_DOCUMENT'),
  validateEmployeeIdParam,
  validateDocumentIdParam,
  validateUpdateEmployeeDocument,
  auditMiddleware('UPDATE_EMPLOYEE_DOCUMENT', 'EmployeeDocument', (req) => req.params.documentId),
  coreHrController.updateEmployeeDocument
);
router.delete(
  '/employees/:id/documents/:documentId',
  authMiddleware,
  requirePermission('MANAGE_EMPLOYEE_DOCUMENT'),
  validateEmployeeIdParam,
  validateDocumentIdParam,
  auditMiddleware('DELETE_EMPLOYEE_DOCUMENT', 'EmployeeDocument', (req) => req.params.documentId),
  coreHrController.deleteEmployeeDocument
);
router.get(
  '/documents/expiring',
  authMiddleware,
  requirePermission('VIEW_EMPLOYEE_DOCUMENT'),
  coreHrController.listExpiringDocuments
);

module.exports = router;
