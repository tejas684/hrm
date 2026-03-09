'use strict';

const { sequelize } = require('../../../config/db');
const { Employee, Location } = require('../../core-hr/models');
const { User } = require('../../auth/models');

const ShiftModel = require('./Shift');
const ShiftRosterModel = require('./ShiftRoster');
const AttendanceRecordModel = require('./AttendanceRecord');
const LateEarlyRuleModel = require('./LateEarlyRule');
const OtRuleModel = require('./OtRule');
const OtRequestModel = require('./OtRequest');
const LeaveTypeModel = require('./LeaveType');
const LeaveBalanceModel = require('./LeaveBalance');
const LeaveApplicationModel = require('./LeaveApplication');
const HolidayModel = require('./Holiday');
const ShiftSwapRequestModel = require('./ShiftSwapRequest');

const { DataTypes } = require('sequelize');

const Shift = ShiftModel(sequelize, DataTypes);
const ShiftRoster = ShiftRosterModel(sequelize, DataTypes);
const AttendanceRecord = AttendanceRecordModel(sequelize, DataTypes);
const LateEarlyRule = LateEarlyRuleModel(sequelize, DataTypes);
const OtRule = OtRuleModel(sequelize, DataTypes);
const OtRequest = OtRequestModel(sequelize, DataTypes);
const LeaveType = LeaveTypeModel(sequelize, DataTypes);
const LeaveBalance = LeaveBalanceModel(sequelize, DataTypes);
const LeaveApplication = LeaveApplicationModel(sequelize, DataTypes);
const Holiday = HolidayModel(sequelize, DataTypes);
const ShiftSwapRequest = ShiftSwapRequestModel(sequelize, DataTypes);

ShiftRoster.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
ShiftRoster.belongsTo(Shift, { as: 'shift', foreignKey: 'shift_id' });
ShiftRoster.belongsTo(Location, { as: 'location', foreignKey: 'location_id' });
Employee.hasMany(ShiftRoster, { as: 'shift_rosters', foreignKey: 'employee_id' });
Shift.hasMany(ShiftRoster, { as: 'rosters', foreignKey: 'shift_id' });

AttendanceRecord.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
AttendanceRecord.belongsTo(Shift, { as: 'shift', foreignKey: 'shift_id' });
Employee.hasMany(AttendanceRecord, { as: 'attendance_records', foreignKey: 'employee_id' });
Shift.hasMany(AttendanceRecord, { as: 'attendance_records', foreignKey: 'shift_id' });

OtRequest.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
OtRequest.belongsTo(AttendanceRecord, { as: 'attendance_record', foreignKey: 'attendance_record_id' });
OtRequest.belongsTo(User, { as: 'approved_by', foreignKey: 'approved_by_user_id' });
Employee.hasMany(OtRequest, { as: 'ot_requests', foreignKey: 'employee_id' });

LeaveBalance.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
LeaveBalance.belongsTo(LeaveType, { as: 'leave_type', foreignKey: 'leave_type_id' });
Employee.hasMany(LeaveBalance, { as: 'leave_balances', foreignKey: 'employee_id' });
LeaveType.hasMany(LeaveBalance, { as: 'balances', foreignKey: 'leave_type_id' });

LeaveApplication.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
LeaveApplication.belongsTo(LeaveType, { as: 'leave_type', foreignKey: 'leave_type_id' });
LeaveApplication.belongsTo(User, { as: 'approved_by', foreignKey: 'approved_by_user_id' });
Employee.hasMany(LeaveApplication, { as: 'leave_applications', foreignKey: 'employee_id' });
LeaveType.hasMany(LeaveApplication, { as: 'applications', foreignKey: 'leave_type_id' });

Holiday.belongsTo(Location, { as: 'location', foreignKey: 'location_id' });
Location.hasMany(Holiday, { as: 'holidays', foreignKey: 'location_id' });

ShiftSwapRequest.belongsTo(Employee, { as: 'employee', foreignKey: 'employee_id' });
ShiftSwapRequest.belongsTo(Shift, { as: 'requested_shift', foreignKey: 'requested_shift_id' });
ShiftSwapRequest.belongsTo(User, { as: 'approved_by', foreignKey: 'approved_by_user_id' });
Employee.hasMany(ShiftSwapRequest, { as: 'shift_swap_requests', foreignKey: 'employee_id' });

module.exports = {
  sequelize,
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
};
