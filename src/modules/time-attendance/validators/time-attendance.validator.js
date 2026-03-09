'use strict';

const AppError = require('../../../utils/app-error');

const validId = (value, label) => {
  const n = Number(value);
  if (!value || Number.isNaN(n) || n <= 0) throw new AppError(`Valid ${label} is required.`, 400);
  return n;
};

const validateIdParam = (req, res, next) => {
  try { validId(req.params.id, 'id'); next(); } catch (e) { next(e); }
};

const validateEmployeeIdParam = (req, res, next) => {
  try { validId(req.params.employeeId, 'employee id'); next(); } catch (e) { next(e); }
};

const validateCreateShift = (req, res, next) => {
  try {
    const { code, name, start_time, end_time } = req.body || {};
    if (!code || !String(code).trim()) throw new AppError('code is required.', 400);
    if (!name || !String(name).trim()) throw new AppError('name is required.', 400);
    if (!start_time) throw new AppError('start_time is required.', 400);
    if (!end_time) throw new AppError('end_time is required.', 400);
    next();
  } catch (e) { next(e); }
};

const validateShiftRoster = (req, res, next) => {
  try {
    const { employee_id, shift_id, effective_from } = req.body || {};
    validId(employee_id, 'employee_id');
    validId(shift_id, 'shift_id');
    if (!effective_from) throw new AppError('effective_from is required.', 400);
    next();
  } catch (e) { next(e); }
};

const validatePunch = (req, res, next) => {
  try {
    const { employee_id, date, type } = req.body || {};
    validId(employee_id, 'employee_id');
    if (!date) throw new AppError('date is required.', 400);
    if (type && !['in', 'out'].includes(String(type).toLowerCase())) throw new AppError('type must be in or out.', 400);
    next();
  } catch (e) { next(e); }
};

const validateLateEarlyRule = (req, res, next) => {
  try {
    const { name, rule_type } = req.body || {};
    if (!name || !String(name).trim()) throw new AppError('name is required.', 400);
    if (!rule_type || !['late_in', 'early_out'].includes(String(rule_type))) throw new AppError('rule_type must be late_in or early_out.', 400);
    next();
  } catch (e) { next(e); }
};

const validateCreateOtRule = (req, res, next) => {
  try {
    const { code, name, multiplier } = req.body || {};
    if (!code || !String(code).trim()) throw new AppError('code is required.', 400);
    if (!name || !String(name).trim()) throw new AppError('name is required.', 400);
    const m = Number(multiplier);
    if (multiplier == null || Number.isNaN(m) || m <= 0) throw new AppError('multiplier must be positive.', 400);
    next();
  } catch (e) { next(e); }
};

const validateOtRequest = (req, res, next) => {
  try {
    const { employee_id, date, requested_minutes } = req.body || {};
    validId(employee_id, 'employee_id');
    if (!date) throw new AppError('date is required.', 400);
    const mins = Number(requested_minutes);
    if (requested_minutes == null || Number.isNaN(mins) || mins <= 0) throw new AppError('requested_minutes must be positive.', 400);
    next();
  } catch (e) { next(e); }
};

const validateLeaveType = (req, res, next) => {
  try {
    const { code, name } = req.body || {};
    if (!code || !String(code).trim()) throw new AppError('code is required.', 400);
    if (!name || !String(name).trim()) throw new AppError('name is required.', 400);
    next();
  } catch (e) { next(e); }
};

const validateLeaveBalance = (req, res, next) => {
  try {
    const { employee_id, leave_type_id, year } = req.body || {};
    validId(employee_id, 'employee_id');
    validId(leave_type_id, 'leave_type_id');
    const y = Number(year);
    if (year == null || Number.isNaN(y)) throw new AppError('year is required.', 400);
    next();
  } catch (e) { next(e); }
};

const validateLeaveApplication = (req, res, next) => {
  try {
    const { employee_id, leave_type_id, from_date, to_date, total_days } = req.body || {};
    validId(employee_id, 'employee_id');
    validId(leave_type_id, 'leave_type_id');
    if (!from_date) throw new AppError('from_date is required.', 400);
    if (!to_date) throw new AppError('to_date is required.', 400);
    const d = Number(total_days);
    if (total_days == null || Number.isNaN(d) || d <= 0) throw new AppError('total_days must be positive.', 400);
    next();
  } catch (e) { next(e); }
};

const validateHoliday = (req, res, next) => {
  try {
    const { date, name } = req.body || {};
    if (!date) throw new AppError('date is required.', 400);
    if (!name || !String(name).trim()) throw new AppError('name is required.', 400);
    next();
  } catch (e) { next(e); }
};

const validateShiftSwap = (req, res, next) => {
  try {
    const { employee_id, from_date, to_date, requested_shift_id } = req.body || {};
    validId(employee_id, 'employee_id');
    validId(requested_shift_id, 'requested_shift_id');
    if (!from_date) throw new AppError('from_date is required.', 400);
    if (!to_date) throw new AppError('to_date is required.', 400);
    next();
  } catch (e) { next(e); }
};

module.exports = {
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
};
