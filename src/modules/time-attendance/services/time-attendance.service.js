'use strict';

const { Op } = require('sequelize');
const AppError = require('../../../utils/app-error');
const { Employee, Location } = require('../../core-hr/models');
const {
  Shift,
  ShiftRoster,
  AttendanceRecord,
  LateEarlyRule,
  OtRule,
  OtRequest,
  LeaveType,
  LeaveBalance,
  LeaveApplication,
  Holiday,
  ShiftSwapRequest,
} = require('../models');
const { User } = require('../../auth/models');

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
  if (id == null) return null;
  const row = await Model.findByPk(id);
  if (!row) throw new AppError(`${label} not found.`, 404);
  return row;
};

function parseTimeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const s = String(timeStr);
  const [h, m] = s.split(':').map(Number);
  if (Number.isNaN(h)) return 0;
  return (h || 0) * 60 + (Number.isNaN(m) ? 0 : m);
}

function getEffectiveShiftForEmployee(rosters, date) {
  const d = date;
  const valid = rosters.filter(
    (r) => r.effective_from <= d && (!r.effective_to || r.effective_to >= d)
  );
  return valid.length ? valid[valid.length - 1] : null;
}

// ---- Shifts ----
const createShift = async (payload) => {
  const code = normalizeText(payload.code);
  const existing = await Shift.findOne({ where: { code } });
  if (existing) throw new AppError('Shift code already exists.', 409);
  return Shift.create({
    code,
    name: normalizeText(payload.name),
    start_time: payload.start_time,
    end_time: payload.end_time,
    break_minutes: Number(payload.break_minutes) || 0,
    grace_in_minutes: Number(payload.grace_in_minutes) || 0,
    grace_out_minutes: Number(payload.grace_out_minutes) || 0,
    is_night_shift: Boolean(payload.is_night_shift),
    is_active: payload.is_active !== false,
  });
};

const listShifts = async (query = {}) => {
  const pagination = parsePagination(query);
  const where = {};
  if (query.is_active !== undefined) where.is_active = Boolean(query.is_active);
  const { rows, count } = await Shift.findAndCountAll({
    where,
    order: [['id', 'ASC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const getShiftById = async (id) => ensureExists(Shift, id, 'Shift');

const updateShift = async (id, payload) => {
  const shift = await ensureExists(Shift, id, 'Shift');
  if (payload.code && payload.code !== shift.code) {
    const existing = await Shift.findOne({ where: { code: normalizeText(payload.code) } });
    if (existing) throw new AppError('Shift code already exists.', 409);
  }
  await shift.update({
    code: payload.code ? normalizeText(payload.code) : shift.code,
    name: payload.name != null ? normalizeText(payload.name) : shift.name,
    start_time: payload.start_time != null ? payload.start_time : shift.start_time,
    end_time: payload.end_time != null ? payload.end_time : shift.end_time,
    break_minutes: payload.break_minutes != null ? Number(payload.break_minutes) : shift.break_minutes,
    grace_in_minutes: payload.grace_in_minutes != null ? Number(payload.grace_in_minutes) : shift.grace_in_minutes,
    grace_out_minutes: payload.grace_out_minutes != null ? Number(payload.grace_out_minutes) : shift.grace_out_minutes,
    is_night_shift: payload.is_night_shift != null ? Boolean(payload.is_night_shift) : shift.is_night_shift,
    is_active: payload.is_active != null ? Boolean(payload.is_active) : shift.is_active,
  });
  return shift;
};

const deleteShift = async (id) => {
  const shift = await ensureExists(Shift, id, 'Shift');
  const rosterCount = await ShiftRoster.count({ where: { shift_id: id } });
  if (rosterCount > 0) {
    throw new AppError('Cannot delete shift. It is linked to shift rosters.', 409);
  }
  const attendanceCount = await AttendanceRecord.count({ where: { shift_id: id } });
  if (attendanceCount > 0) {
    throw new AppError('Cannot delete shift. It is linked to attendance records.', 409);
  }
  const swapCount = await ShiftSwapRequest.count({ where: { requested_shift_id: id } });
  if (swapCount > 0) {
    throw new AppError('Cannot delete shift. It is linked to shift swap requests.', 409);
  }
  await shift.destroy();
  return { message: 'Shift deleted successfully.' };
};

// ---- Shift Roster ----
const assignShiftRoster = async (payload) => {
  await ensureExists(Employee, payload.employee_id, 'Employee');
  await ensureExists(Shift, payload.shift_id, 'Shift');
  if (payload.location_id) await ensureExists(Location, payload.location_id, 'Location');
  const effectiveFrom = payload.effective_from;
  if (!effectiveFrom) throw new AppError('effective_from is required.', 400);
  return ShiftRoster.create({
    employee_id: payload.employee_id,
    shift_id: payload.shift_id,
    effective_from: effectiveFrom,
    effective_to: payload.effective_to || null,
    location_id: payload.location_id || null,
  });
};

const listShiftRosters = async (query = {}) => {
  const pagination = parsePagination(query);
  const where = {};
  if (query.employee_id) where.employee_id = query.employee_id;
  if (query.shift_id) where.shift_id = query.shift_id;
  if (query.effective_from) where.effective_from = { [Op.gte]: query.effective_from };
  if (query.effective_to) where.effective_to = { [Op.or]: [{ [Op.lte]: query.effective_to }, null] };
  const { rows, count } = await ShiftRoster.findAndCountAll({
    where,
    include: [
      { model: Employee, as: 'employee', attributes: ['id', 'employee_code', 'first_name', 'last_name'] },
      { model: Shift, as: 'shift', attributes: ['id', 'code', 'name', 'start_time', 'end_time'] },
      { model: Location, as: 'location', attributes: ['id', 'code', 'name'], required: false },
    ],
    order: [['effective_from', 'DESC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const getEffectiveShiftForEmployeeOnDate = async (employeeId, date) => {
  await ensureExists(Employee, employeeId, 'Employee');
  const rosters = await ShiftRoster.findAll({
    where: { employee_id: employeeId },
    include: [{ model: Shift, as: 'shift' }],
    order: [['effective_from', 'DESC']],
  });
  const roster = getEffectiveShiftForEmployee(rosters, date);
  return roster ? roster.shift : null;
};

// ---- Attendance ----
const punch = async (payload) => {
  const { employee_id, date, type, source = 'manual', remarks } = payload;
  await ensureExists(Employee, employee_id, 'Employee');
  if (!date) throw new AppError('date is required.', 400);
  const t = (type || 'in').toLowerCase();
  if (!['in', 'out'].includes(t)) throw new AppError('type must be in or out.', 400);

  let record = await AttendanceRecord.findOne({ where: { employee_id, date } });
  const now = new Date();

  if (t === 'in') {
    if (record && record.check_in) throw new AppError('Check-in already recorded for this date.', 400);
    if (!record) {
      const shift = await getEffectiveShiftForEmployeeOnDate(employee_id, date);
      record = await AttendanceRecord.create({
        employee_id,
        date,
        check_in: now,
        shift_id: shift ? shift.id : null,
        source,
        status: 'present',
        remarks: remarks || null,
      });
    } else {
      await record.update({ check_in: now, source, remarks: remarks || record.remarks });
    }
    return record.reload();
  }

  if (t === 'out') {
    if (!record) throw new AppError('No check-in found for this date. Punch in first.', 400);
    if (record.check_out) throw new AppError('Check-out already recorded for this date.', 400);
    await record.update({ check_out: now });
    await recalcAttendanceMinutes(record.id);
    return record.reload();
  }
};

async function recalcAttendanceMinutes(attendanceRecordId) {
  const record = await AttendanceRecord.findByPk(attendanceRecordId, { include: [{ model: Shift, as: 'shift' }] });
  if (!record || !record.check_in || !record.check_out) return;
  const shift = record.shift;
  const checkIn = new Date(record.check_in);
  const checkOut = new Date(record.check_out);
  let workingMs = checkOut - checkIn;
  if (workingMs < 0) workingMs = 0;
  let workingMinutes = Math.floor(workingMs / 60000);
  let lateMinutes = 0;
  let earlyOutMinutes = 0;

  if (shift) {
    const dayStart = new Date(record.date);
    const [sh, sm] = (shift.start_time || '').toString().split(':').map(Number);
    const [eh, em] = (shift.end_time || '').toString().split(':').map(Number);
    const shiftStart = new Date(dayStart);
    shiftStart.setHours(sh || 0, sm || 0, 0, 0);
    const shiftEnd = new Date(dayStart);
    shiftEnd.setHours(eh || 0, em || 0, 0, 0);
    if (shift.is_night_shift && shiftEnd < shiftStart) shiftEnd.setDate(shiftEnd.getDate() + 1);
    const graceIn = (shift.grace_in_minutes || 0) * 60000;
    const graceOut = (shift.grace_out_minutes || 0) * 60000;
    if (checkIn > shiftStart.getTime() + graceIn) {
      lateMinutes = Math.floor((checkIn - shiftStart - graceIn) / 60000);
      if (lateMinutes < 0) lateMinutes = 0;
    }
    if (checkOut < shiftEnd.getTime() - graceOut) {
      earlyOutMinutes = Math.floor((shiftEnd - graceOut - checkOut) / 60000);
      if (earlyOutMinutes < 0) earlyOutMinutes = 0;
    }
  }

  const breakMins = shift ? (shift.break_minutes || 0) : 0;
  workingMinutes = Math.max(0, workingMinutes - breakMins);
  await record.update({
    working_minutes: workingMinutes,
    late_minutes: lateMinutes,
    early_out_minutes: earlyOutMinutes,
  });
}

const listAttendance = async (query = {}) => {
  const pagination = parsePagination(query);
  const where = {};
  if (query.employee_id) where.employee_id = query.employee_id;
  if (query.from_date || query.to_date) {
    where.date = {};
    if (query.from_date) where.date[Op.gte] = query.from_date;
    if (query.to_date) where.date[Op.lte] = query.to_date;
  }
  if (query.status) where.status = query.status;
  const { rows, count } = await AttendanceRecord.findAndCountAll({
    where,
    include: [
      { model: Employee, as: 'employee', attributes: ['id', 'employee_code', 'first_name', 'last_name'] },
      { model: Shift, as: 'shift', attributes: ['id', 'code', 'name', 'start_time', 'end_time'], required: false },
    ],
    order: [['date', 'DESC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const getAttendanceByEmployeeAndDate = async (employeeId, date) => {
  await ensureExists(Employee, employeeId, 'Employee');
  const record = await AttendanceRecord.findOne({
    where: { employee_id: employeeId, date },
    include: [
      { model: Employee, as: 'employee', attributes: ['id', 'employee_code', 'first_name', 'last_name'] },
      { model: Shift, as: 'shift', required: false },
    ],
  });
  return record;
};

// ---- Late/Early rules ----
const listLateEarlyRules = async (query = {}) => {
  const where = {};
  if (query.rule_type) where.rule_type = query.rule_type;
  if (query.is_active !== undefined) where.is_active = query.is_active;
  const rows = await LateEarlyRule.findAll({ where, order: [['id', 'ASC']] });
  return rows;
};

const createLateEarlyRule = async (payload) => {
  const ruleType = normalizeText(payload.rule_type);
  if (!['late_in', 'early_out'].includes(ruleType)) throw new AppError('rule_type must be late_in or early_out.', 400);
  return LateEarlyRule.create({
    name: normalizeText(payload.name),
    rule_type: ruleType,
    grace_minutes: Number(payload.grace_minutes) || 0,
    deduct_per_minute: payload.deduct_per_minute != null ? Number(payload.deduct_per_minute) : null,
    is_active: payload.is_active !== false,
  });
};

const updateLateEarlyRule = async (id, payload) => {
  const rule = await ensureExists(LateEarlyRule, id, 'Late/Early rule');
  if (payload.rule_type && !['late_in', 'early_out'].includes(normalizeText(payload.rule_type)))
    throw new AppError('rule_type must be late_in or early_out.', 400);
  await rule.update(payload);
  return rule;
};

// ---- OT rules ----
const createOtRule = async (payload) => {
  const code = normalizeText(payload.code);
  const existing = await OtRule.findOne({ where: { code } });
  if (existing) throw new AppError('OT rule code already exists.', 409);
  const multiplier = Number(payload.multiplier);
  if (Number.isNaN(multiplier) || multiplier <= 0) throw new AppError('multiplier must be a positive number.', 400);
  return OtRule.create({
    code,
    name: normalizeText(payload.name),
    multiplier,
    min_minutes_after_shift: Number(payload.min_minutes_after_shift) || 0,
    is_active: payload.is_active !== false,
  });
};

const listOtRules = async (query = {}) => {
  const pagination = parsePagination(query);
  const where = {};
  if (query.is_active !== undefined) where.is_active = query.is_active;
  const { rows, count } = await OtRule.findAndCountAll({
    where,
    order: [['id', 'ASC']],
    offset: parsePagination(query).offset,
    limit: parsePagination(query).limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const updateOtRule = async (id, payload) => {
  const rule = await ensureExists(OtRule, id, 'OT rule');
  if (payload.code && payload.code !== rule.code) {
    const existing = await OtRule.findOne({ where: { code: normalizeText(payload.code) } });
    if (existing) throw new AppError('OT rule code already exists.', 409);
  }
  if (payload.multiplier != null && (Number.isNaN(Number(payload.multiplier)) || Number(payload.multiplier) <= 0))
    throw new AppError('multiplier must be a positive number.', 400);
  await rule.update(payload);
  return rule;
};

const deleteOtRule = async (id) => {
  const rule = await ensureExists(OtRule, id, 'OT rule');
  await rule.destroy();
  return { message: 'OT rule deleted successfully.' };
};

// ---- OT requests ----
const createOtRequest = async (payload) => {
  await ensureExists(Employee, payload.employee_id, 'Employee');
  const date = payload.date;
  const requestedMinutes = Number(payload.requested_minutes);
  if (!date) throw new AppError('date is required.', 400);
  if (Number.isNaN(requestedMinutes) || requestedMinutes <= 0) throw new AppError('requested_minutes must be positive.', 400);
  const record = await AttendanceRecord.findOne({ where: { employee_id: payload.employee_id, date } });
  return OtRequest.create({
    employee_id: payload.employee_id,
    attendance_record_id: record ? record.id : null,
    date,
    requested_minutes: requestedMinutes,
    status: 'pending',
  });
};

const listOtRequests = async (query = {}) => {
  const pagination = parsePagination(query);
  const where = {};
  if (query.employee_id) where.employee_id = query.employee_id;
  if (query.status) where.status = query.status;
  const { rows, count } = await OtRequest.findAndCountAll({
    where,
    include: [
      { model: Employee, as: 'employee', attributes: ['id', 'employee_code', 'first_name', 'last_name'] },
    ],
    order: [['date', 'DESC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const approveOtRequest = async (id, payload) => {
  const request = await ensureExists(OtRequest, id, 'OT request');
  if (request.status !== 'pending') throw new AppError('OT request is not pending.', 400);
  const approvedMinutes = payload.approved_minutes != null ? Number(payload.approved_minutes) : request.requested_minutes;
  const approvedByUserId = payload.approved_by_user_id;
  await request.update({
    status: 'approved',
    approved_minutes: approvedMinutes,
    approved_by_user_id: approvedByUserId || null,
    approved_at: new Date(),
    remarks: payload.remarks != null ? payload.remarks : request.remarks,
  });
  if (request.attendance_record_id) {
    const att = await AttendanceRecord.findByPk(request.attendance_record_id);
    if (att) await att.update({ ot_minutes: approvedMinutes, ot_approved_at: new Date() });
  } else {
    let att = await AttendanceRecord.findOne({ where: { employee_id: request.employee_id, date: request.date } });
    if (!att) {
      att = await AttendanceRecord.create({
        employee_id: request.employee_id,
        date: request.date,
        status: 'present',
        ot_minutes: approvedMinutes,
        ot_approved_at: new Date(),
      });
    } else {
      await att.update({ ot_minutes: approvedMinutes, ot_approved_at: new Date() });
    }
  }
  return request.reload();
};

const rejectOtRequest = async (id, payload) => {
  const request = await ensureExists(OtRequest, id, 'OT request');
  if (request.status !== 'pending') throw new AppError('OT request is not pending.', 400);
  await request.update({
    status: 'rejected',
    approved_by_user_id: payload.approved_by_user_id || null,
    approved_at: new Date(),
    remarks: payload.remarks != null ? payload.remarks : request.remarks,
  });
  return request.reload();
};

// ---- Leave types ----
const createLeaveType = async (payload) => {
  const code = normalizeText(payload.code);
  const existing = await LeaveType.findOne({ where: { code } });
  if (existing) throw new AppError('Leave type code already exists.', 409);
  return LeaveType.create({
    code,
    name: normalizeText(payload.name),
    is_paid: payload.is_paid !== false,
    max_days_per_year: payload.max_days_per_year != null ? Number(payload.max_days_per_year) : null,
    carry_forward_days: payload.carry_forward_days != null ? Number(payload.carry_forward_days) : 0,
    encashable: Boolean(payload.encashable),
    is_active: payload.is_active !== false,
  });
};

const listLeaveTypes = async (query = {}) => {
  const where = {};
  if (query.is_active !== undefined) where.is_active = query.is_active;
  const rows = await LeaveType.findAll({ where, order: [['id', 'ASC']] });
  return rows;
};

const updateLeaveType = async (id, payload) => {
  const lt = await ensureExists(LeaveType, id, 'Leave type');
  if (payload.code && payload.code !== lt.code) {
    const existing = await LeaveType.findOne({ where: { code: normalizeText(payload.code) } });
    if (existing) throw new AppError('Leave type code already exists.', 409);
  }
  await lt.update(payload);
  return lt;
};

const deleteLeaveType = async (id) => {
  const leaveType = await ensureExists(LeaveType, id, 'Leave type');
  const balanceCount = await LeaveBalance.count({ where: { leave_type_id: id } });
  if (balanceCount > 0) {
    throw new AppError('Cannot delete leave type. It is linked to leave balances.', 409);
  }
  const applicationCount = await LeaveApplication.count({ where: { leave_type_id: id } });
  if (applicationCount > 0) {
    throw new AppError('Cannot delete leave type. It is linked to leave applications.', 409);
  }
  await leaveType.destroy();
  return { message: 'Leave type deleted successfully.' };
};

// ---- Leave balance ----
const initLeaveBalance = async (payload) => {
  await ensureExists(Employee, payload.employee_id, 'Employee');
  await ensureExists(LeaveType, payload.leave_type_id, 'Leave type');
  const year = Number(payload.year);
  if (Number.isNaN(year)) throw new AppError('year is required.', 400);
  const existing = await LeaveBalance.findOne({
    where: { employee_id: payload.employee_id, leave_type_id: payload.leave_type_id, year },
  });
  if (existing) throw new AppError('Leave balance for this employee/type/year already exists.', 409);
  const opening = Number(payload.opening_balance) || 0;
  const accrued = Number(payload.accrued) || 0;
  const carryForward = Number(payload.carry_forward) || 0;
  const closing = opening + accrued + carryForward;
  return LeaveBalance.create({
    employee_id: payload.employee_id,
    leave_type_id: payload.leave_type_id,
    year,
    opening_balance: opening,
    accrued,
    used: 0,
    carry_forward: carryForward,
    closing_balance: closing,
    encashed: 0,
  });
};

const getLeaveBalances = async (employeeId, year) => {
  await ensureExists(Employee, employeeId, 'Employee');
  const rows = await LeaveBalance.findAll({
    where: { employee_id: employeeId, year: year || new Date().getFullYear() },
    include: [{ model: LeaveType, as: 'leave_type', attributes: ['id', 'code', 'name', 'is_paid'] }],
    order: [['leave_type_id', 'ASC']],
  });
  return rows;
};

// ---- Leave applications ----
const createLeaveApplication = async (payload) => {
  await ensureExists(Employee, payload.employee_id, 'Employee');
  const leaveType = await LeaveType.findByPk(payload.leave_type_id);
  if (!leaveType) {
    throw new AppError(
      'Leave type not found. Ensure leave types exist: run "npx sequelize-cli db:migrate" or "node scripts/seed-leave-types.js".',
      404
    );
  }
  const fromDate = payload.from_date;
  const toDate = payload.to_date;
  const totalDays = Number(payload.total_days);
  if (!fromDate || !toDate) throw new AppError('from_date and to_date are required.', 400);
  if (Number.isNaN(totalDays) || totalDays <= 0) throw new AppError('total_days must be positive.', 400);
  return LeaveApplication.create({
    employee_id: payload.employee_id,
    leave_type_id: payload.leave_type_id,
    from_date: fromDate,
    to_date: toDate,
    total_days: totalDays,
    reason: payload.reason || null,
    status: 'pending',
  });
};

const listLeaveApplications = async (query = {}) => {
  const pagination = parsePagination(query);
  const where = {};
  if (query.employee_id) where.employee_id = query.employee_id;
  if (query.status) where.status = query.status;
  const { rows, count } = await LeaveApplication.findAndCountAll({
    where,
    include: [
      { model: Employee, as: 'employee', attributes: ['id', 'employee_code', 'first_name', 'last_name'] },
      { model: LeaveType, as: 'leave_type', attributes: ['id', 'code', 'name'] },
    ],
    order: [['from_date', 'DESC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const approveLeaveApplication = async (id, payload) => {
  const app = await ensureExists(LeaveApplication, id, 'Leave application');
  if (app.status !== 'pending') throw new AppError('Leave application is not pending.', 400);
  const year = new Date(app.from_date).getFullYear();
  let balance = await LeaveBalance.findOne({
    where: { employee_id: app.employee_id, leave_type_id: app.leave_type_id, year },
  });
  if (!balance) throw new AppError('No leave balance found for this employee/type/year.', 400);
  const requestedDays = Number(app.total_days);
  const currentUsed = Number(balance.used) || 0;
  const currentClosing = Number(balance.closing_balance) || 0;
  if (requestedDays > currentClosing) throw new AppError('Insufficient leave balance.', 400);
  await balance.update({
    used: currentUsed + requestedDays,
    closing_balance: currentClosing - requestedDays,
  });
  await app.update({
    status: 'approved',
    approved_by_user_id: payload.approved_by_user_id || null,
    approved_at: new Date(),
    remarks: payload.remarks != null ? payload.remarks : app.remarks,
  });
  return app.reload();
};

const rejectLeaveApplication = async (id, payload) => {
  const app = await ensureExists(LeaveApplication, id, 'Leave application');
  if (app.status !== 'pending') throw new AppError('Leave application is not pending.', 400);
  await app.update({
    status: 'rejected',
    approved_by_user_id: payload.approved_by_user_id || null,
    approved_at: new Date(),
    remarks: payload.remarks != null ? payload.remarks : app.remarks,
  });
  return app.reload();
};

// ---- Holidays ----
const createHoliday = async (payload) => {
  if (payload.location_id) await ensureExists(Location, payload.location_id, 'Location');
  const date = payload.date;
  if (!date) throw new AppError('date is required.', 400);
  const existing = await Holiday.findOne({ where: { location_id: payload.location_id || null, date } });
  if (existing) throw new AppError('Holiday already exists for this location and date.', 409);
  return Holiday.create({
    location_id: payload.location_id || null,
    date,
    name: normalizeText(payload.name),
    is_optional: Boolean(payload.is_optional),
  });
};

const listHolidays = async (query = {}) => {
  const where = {};
  if (query.location_id !== undefined) where.location_id = query.location_id;
  if (query.year) {
    where.date = { [Op.gte]: `${query.year}-01-01`, [Op.lte]: `${query.year}-12-31` };
  }
  const rows = await Holiday.findAll({
    where,
    include: [{ model: Location, as: 'location', attributes: ['id', 'code', 'name'], required: false }],
    order: [['date', 'ASC']],
  });
  return rows;
};

const updateHoliday = async (id, payload) => {
  const h = await ensureExists(Holiday, id, 'Holiday');
  await h.update({
    name: payload.name != null ? normalizeText(payload.name) : h.name,
    is_optional: payload.is_optional != null ? Boolean(payload.is_optional) : h.is_optional,
  });
  return h.reload();
};

const deleteHoliday = async (id) => {
  const h = await ensureExists(Holiday, id, 'Holiday');
  await h.destroy();
  return { deleted: true };
};

// ---- Shift swap ----
const createShiftSwapRequest = async (payload) => {
  await ensureExists(Employee, payload.employee_id, 'Employee');
  await ensureExists(Shift, payload.requested_shift_id, 'Shift');
  if (!payload.from_date || !payload.to_date) throw new AppError('from_date and to_date are required.', 400);
  return ShiftSwapRequest.create({
    employee_id: payload.employee_id,
    from_date: payload.from_date,
    to_date: payload.to_date,
    requested_shift_id: payload.requested_shift_id,
    reason: payload.reason || null,
    status: 'pending',
  });
};

const listShiftSwapRequests = async (query = {}) => {
  const pagination = parsePagination(query);
  const where = {};
  if (query.employee_id) where.employee_id = query.employee_id;
  if (query.status) where.status = query.status;
  const { rows, count } = await ShiftSwapRequest.findAndCountAll({
    where,
    include: [
      { model: Employee, as: 'employee', attributes: ['id', 'employee_code', 'first_name', 'last_name'] },
      { model: Shift, as: 'requested_shift', attributes: ['id', 'code', 'name'] },
    ],
    order: [['from_date', 'DESC']],
    offset: pagination.offset,
    limit: pagination.limit,
  });
  return listWrapper(rows, count, pagination.page, pagination.limit);
};

const approveShiftSwapRequest = async (id, payload) => {
  const req = await ensureExists(ShiftSwapRequest, id, 'Shift swap request');
  if (req.status !== 'pending') throw new AppError('Shift swap request is not pending.', 400);
  await req.update({
    status: 'approved',
    approved_by_user_id: payload.approved_by_user_id || null,
    approved_at: new Date(),
  });
  return req.reload();
};

const rejectShiftSwapRequest = async (id, payload) => {
  const req = await ensureExists(ShiftSwapRequest, id, 'Shift swap request');
  if (req.status !== 'pending') throw new AppError('Shift swap request is not pending.', 400);
  await req.update({
    status: 'rejected',
    approved_by_user_id: payload.approved_by_user_id || null,
    approved_at: new Date(),
  });
  return req.reload();
};

module.exports = {
  createShift,
  listShifts,
  getShiftById,
  updateShift,
  deleteShift,
  assignShiftRoster,
  listShiftRosters,
  getEffectiveShiftForEmployeeOnDate,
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
