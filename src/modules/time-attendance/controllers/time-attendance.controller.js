'use strict';

const service = require('../services/time-attendance.service');

const createShift = async (req, res, next) => {
  try {
    const data = await service.createShift(req.body);
    return res.status(201).json({ success: true, data });
  } catch (e) { return next(e); }
};

const listShifts = async (req, res, next) => {
  try {
    const data = await service.listShifts(req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const getShiftById = async (req, res, next) => {
  try {
    const data = await service.getShiftById(Number(req.params.id));
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const updateShift = async (req, res, next) => {
  try {
    const data = await service.updateShift(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const deleteShift = async (req, res, next) => {
  try {
    const data = await service.deleteShift(Number(req.params.id));
    return res.status(200).json({ success: true, ...data });
  } catch (e) { return next(e); }
};

const assignShiftRoster = async (req, res, next) => {
  try {
    const data = await service.assignShiftRoster(req.body);
    return res.status(201).json({ success: true, data });
  } catch (e) { return next(e); }
};

const listShiftRosters = async (req, res, next) => {
  try {
    const data = await service.listShiftRosters(req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const punch = async (req, res, next) => {
  try {
    const data = await service.punch(req.body);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const listAttendance = async (req, res, next) => {
  try {
    const data = await service.listAttendance(req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const getAttendanceByEmployeeAndDate = async (req, res, next) => {
  try {
    const data = await service.getAttendanceByEmployeeAndDate(Number(req.params.employeeId), req.params.date);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const listLateEarlyRules = async (req, res, next) => {
  try {
    const data = await service.listLateEarlyRules(req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const createLateEarlyRule = async (req, res, next) => {
  try {
    const data = await service.createLateEarlyRule(req.body);
    return res.status(201).json({ success: true, data });
  } catch (e) { return next(e); }
};

const updateLateEarlyRule = async (req, res, next) => {
  try {
    const data = await service.updateLateEarlyRule(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const createOtRule = async (req, res, next) => {
  try {
    const data = await service.createOtRule(req.body);
    return res.status(201).json({ success: true, data });
  } catch (e) { return next(e); }
};

const listOtRules = async (req, res, next) => {
  try {
    const data = await service.listOtRules(req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const updateOtRule = async (req, res, next) => {
  try {
    const data = await service.updateOtRule(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const deleteOtRule = async (req, res, next) => {
  try {
    const data = await service.deleteOtRule(Number(req.params.id));
    return res.status(200).json({ success: true, ...data });
  } catch (e) { return next(e); }
};

const createOtRequest = async (req, res, next) => {
  try {
    const data = await service.createOtRequest(req.body);
    return res.status(201).json({ success: true, data });
  } catch (e) { return next(e); }
};

const listOtRequests = async (req, res, next) => {
  try {
    const data = await service.listOtRequests(req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const approveOtRequest = async (req, res, next) => {
  try {
    const payload = { ...req.body, approved_by_user_id: req.user?.id };
    const data = await service.approveOtRequest(Number(req.params.id), payload);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const rejectOtRequest = async (req, res, next) => {
  try {
    const payload = { ...req.body, approved_by_user_id: req.user?.id };
    const data = await service.rejectOtRequest(Number(req.params.id), payload);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const createLeaveType = async (req, res, next) => {
  try {
    const data = await service.createLeaveType(req.body);
    return res.status(201).json({ success: true, data });
  } catch (e) { return next(e); }
};

const listLeaveTypes = async (req, res, next) => {
  try {
    const data = await service.listLeaveTypes(req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const updateLeaveType = async (req, res, next) => {
  try {
    const data = await service.updateLeaveType(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const deleteLeaveType = async (req, res, next) => {
  try {
    const data = await service.deleteLeaveType(Number(req.params.id));
    return res.status(200).json({ success: true, ...data });
  } catch (e) { return next(e); }
};

const initLeaveBalance = async (req, res, next) => {
  try {
    const data = await service.initLeaveBalance(req.body);
    return res.status(201).json({ success: true, data });
  } catch (e) { return next(e); }
};

const getLeaveBalances = async (req, res, next) => {
  try {
    const year = req.query.year || new Date().getFullYear();
    const data = await service.getLeaveBalances(Number(req.params.employeeId), year);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const createLeaveApplication = async (req, res, next) => {
  try {
    const data = await service.createLeaveApplication(req.body);
    return res.status(201).json({ success: true, data });
  } catch (e) { return next(e); }
};

const listLeaveApplications = async (req, res, next) => {
  try {
    const data = await service.listLeaveApplications(req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const approveLeaveApplication = async (req, res, next) => {
  try {
    const payload = { ...req.body, approved_by_user_id: req.user?.id };
    const data = await service.approveLeaveApplication(Number(req.params.id), payload);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const rejectLeaveApplication = async (req, res, next) => {
  try {
    const payload = { ...req.body, approved_by_user_id: req.user?.id };
    const data = await service.rejectLeaveApplication(Number(req.params.id), payload);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const createHoliday = async (req, res, next) => {
  try {
    const data = await service.createHoliday(req.body);
    return res.status(201).json({ success: true, data });
  } catch (e) { return next(e); }
};

const listHolidays = async (req, res, next) => {
  try {
    const data = await service.listHolidays(req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const updateHoliday = async (req, res, next) => {
  try {
    const data = await service.updateHoliday(Number(req.params.id), req.body);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const deleteHoliday = async (req, res, next) => {
  try {
    await service.deleteHoliday(Number(req.params.id));
    return res.status(200).json({ success: true, data: { deleted: true } });
  } catch (e) { return next(e); }
};

const createShiftSwapRequest = async (req, res, next) => {
  try {
    const data = await service.createShiftSwapRequest(req.body);
    return res.status(201).json({ success: true, data });
  } catch (e) { return next(e); }
};

const listShiftSwapRequests = async (req, res, next) => {
  try {
    const data = await service.listShiftSwapRequests(req.query);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const approveShiftSwapRequest = async (req, res, next) => {
  try {
    const payload = { approved_by_user_id: req.user?.id };
    const data = await service.approveShiftSwapRequest(Number(req.params.id), payload);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

const rejectShiftSwapRequest = async (req, res, next) => {
  try {
    const payload = { approved_by_user_id: req.user?.id };
    const data = await service.rejectShiftSwapRequest(Number(req.params.id), payload);
    return res.status(200).json({ success: true, data });
  } catch (e) { return next(e); }
};

module.exports = {
  createShift,
  listShifts,
  getShiftById,
  updateShift,
  deleteShift,
  assignShiftRoster,
  listShiftRosters,
  punch,
  listAttendance,
  getAttendanceByEmployeeAndDate,
  listLateEarlyRules,
  createLateEarlyRule,
  updateLateEarlyRule,
  createOtRule,
  listOtRules,
  updateOtRule,
  deleteOtRule,
  createOtRequest,
  listOtRequests,
  approveOtRequest,
  rejectOtRequest,
  createLeaveType,
  listLeaveTypes,
  updateLeaveType,
  deleteLeaveType,
  initLeaveBalance,
  getLeaveBalances,
  createLeaveApplication,
  listLeaveApplications,
  approveLeaveApplication,
  rejectLeaveApplication,
  createHoliday,
  listHolidays,
  updateHoliday,
  deleteHoliday,
  createShiftSwapRequest,
  listShiftSwapRequests,
  approveShiftSwapRequest,
  rejectShiftSwapRequest,
};
