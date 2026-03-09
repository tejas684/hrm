'use strict';

const express = require('express');
const authMiddleware = require('../../../middleware/auth.middleware');
const { requirePermission } = require('../../../middleware/rbac.middleware');
const auditMiddleware = require('../../../middleware/audit.middleware');
const controller = require('../controllers/time-attendance.controller');
const {
  validateIdParam,
  validateEmployeeIdParam,
  validateCreateShift,
  validateShiftRoster,
  validatePunch,
  validateLateEarlyRule,
  validateCreateOtRule,
  validateOtRequest,
  validateLeaveType,
  validateLeaveBalance,
  validateLeaveApplication,
  validateHoliday,
  validateShiftSwap,
} = require('../validators/time-attendance.validator');

const router = express.Router();

// Shifts
router.post(
  '/shifts',
  authMiddleware,
  requirePermission('MANAGE_SHIFTS'),
  validateCreateShift,
  auditMiddleware('CREATE_SHIFT', 'Shift', (req) => req.body.code),
  controller.createShift
);
router.get('/shifts', authMiddleware, requirePermission('VIEW_ATTENDANCE'), controller.listShifts);
router.get('/shifts/:id', authMiddleware, requirePermission('VIEW_ATTENDANCE'), validateIdParam, controller.getShiftById);
router.patch('/shifts/:id', authMiddleware, requirePermission('MANAGE_SHIFTS'), validateIdParam, controller.updateShift);
router.delete('/shifts/:id', authMiddleware, requirePermission('MANAGE_SHIFTS'), validateIdParam, controller.deleteShift);

// Shift roster
router.post(
  '/shift-rosters',
  authMiddleware,
  requirePermission('MANAGE_SHIFTS'),
  validateShiftRoster,
  controller.assignShiftRoster
);
router.get('/shift-rosters', authMiddleware, requirePermission('VIEW_ATTENDANCE'), controller.listShiftRosters);

// Attendance punch & list
router.post('/attendance/punch', authMiddleware, requirePermission('VIEW_ATTENDANCE'), validatePunch, controller.punch);
router.get('/attendance', authMiddleware, requirePermission('VIEW_ATTENDANCE'), controller.listAttendance);
router.get(
  '/attendance/employees/:employeeId/dates/:date',
  authMiddleware,
  requirePermission('VIEW_ATTENDANCE'),
  validateEmployeeIdParam,
  controller.getAttendanceByEmployeeAndDate
);

// Late/Early rules
router.get('/late-early-rules', authMiddleware, requirePermission('VIEW_ATTENDANCE'), controller.listLateEarlyRules);
router.post(
  '/late-early-rules',
  authMiddleware,
  requirePermission('MANAGE_SHIFTS'),
  validateLateEarlyRule,
  controller.createLateEarlyRule
);
router.patch(
  '/late-early-rules/:id',
  authMiddleware,
  requirePermission('MANAGE_SHIFTS'),
  validateIdParam,
  controller.updateLateEarlyRule
);

// OT rules
router.post(
  '/ot-rules',
  authMiddleware,
  requirePermission('MANAGE_OT_RULES'),
  validateCreateOtRule,
  controller.createOtRule
);
router.get('/ot-rules', authMiddleware, requirePermission('VIEW_ATTENDANCE'), controller.listOtRules);
router.patch('/ot-rules/:id', authMiddleware, requirePermission('MANAGE_OT_RULES'), validateIdParam, controller.updateOtRule);
router.delete('/ot-rules/:id', authMiddleware, requirePermission('MANAGE_OT_RULES'), validateIdParam, controller.deleteOtRule);

// OT requests
router.post('/ot-requests', authMiddleware, requirePermission('VIEW_ATTENDANCE'), validateOtRequest, controller.createOtRequest);
router.get('/ot-requests', authMiddleware, requirePermission('VIEW_ATTENDANCE'), controller.listOtRequests);
router.patch('/ot-requests/:id/approve', authMiddleware, requirePermission('APPROVE_OT'), validateIdParam, controller.approveOtRequest);
router.patch('/ot-requests/:id/reject', authMiddleware, requirePermission('APPROVE_OT'), validateIdParam, controller.rejectOtRequest);

// Leave types
router.post(
  '/leave-types',
  authMiddleware,
  requirePermission('MANAGE_LEAVE_TYPES'),
  validateLeaveType,
  controller.createLeaveType
);
router.get('/leave-types', authMiddleware, requirePermission('VIEW_ATTENDANCE'), controller.listLeaveTypes);
router.patch('/leave-types/:id', authMiddleware, requirePermission('MANAGE_LEAVE_TYPES'), validateIdParam, controller.updateLeaveType);
router.delete('/leave-types/:id', authMiddleware, requirePermission('MANAGE_LEAVE_TYPES'), validateIdParam, controller.deleteLeaveType);

// Leave balance
router.post(
  '/leave-balances',
  authMiddleware,
  requirePermission('MANAGE_LEAVE_TYPES'),
  validateLeaveBalance,
  controller.initLeaveBalance
);
router.get(
  '/employees/:employeeId/leave-balances',
  authMiddleware,
  requirePermission('VIEW_ATTENDANCE'),
  validateEmployeeIdParam,
  controller.getLeaveBalances
);

// Leave applications
router.post(
  '/leave-applications',
  authMiddleware,
  requirePermission('VIEW_ATTENDANCE'),
  validateLeaveApplication,
  controller.createLeaveApplication
);
router.get('/leave-applications', authMiddleware, requirePermission('VIEW_ATTENDANCE'), controller.listLeaveApplications);
router.patch(
  '/leave-applications/:id/approve',
  authMiddleware,
  requirePermission('APPROVE_LEAVE'),
  validateIdParam,
  controller.approveLeaveApplication
);
router.patch(
  '/leave-applications/:id/reject',
  authMiddleware,
  requirePermission('APPROVE_LEAVE'),
  validateIdParam,
  controller.rejectLeaveApplication
);

// Holidays
router.post(
  '/holidays',
  authMiddleware,
  requirePermission('MANAGE_HOLIDAYS'),
  validateHoliday,
  controller.createHoliday
);
router.get('/holidays', authMiddleware, requirePermission('VIEW_ATTENDANCE'), controller.listHolidays);
router.patch('/holidays/:id', authMiddleware, requirePermission('MANAGE_HOLIDAYS'), validateIdParam, controller.updateHoliday);
router.delete('/holidays/:id', authMiddleware, requirePermission('MANAGE_HOLIDAYS'), validateIdParam, controller.deleteHoliday);

// Shift swap
router.post(
  '/shift-swap-requests',
  authMiddleware,
  requirePermission('VIEW_ATTENDANCE'),
  validateShiftSwap,
  controller.createShiftSwapRequest
);
router.get('/shift-swap-requests', authMiddleware, requirePermission('VIEW_ATTENDANCE'), controller.listShiftSwapRequests);
router.patch(
  '/shift-swap-requests/:id/approve',
  authMiddleware,
  requirePermission('MANAGE_SHIFTS'),
  validateIdParam,
  controller.approveShiftSwapRequest
);
router.patch(
  '/shift-swap-requests/:id/reject',
  authMiddleware,
  requirePermission('MANAGE_SHIFTS'),
  validateIdParam,
  controller.rejectShiftSwapRequest
);

module.exports = router;
