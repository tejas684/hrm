'use strict';

/**
 * Seed default leave types so POST /api/time-attendance/leave-applications works with leave_type_id: 1.
 * Run: node scripts/seed-leave-types.js
 */
require('dotenv').config();
const { sequelize } = require('../src/config/db');
const LeaveTypeModel = require('../src/modules/time-attendance/models/LeaveType');
const { DataTypes } = require('sequelize');

const LeaveType = LeaveTypeModel(sequelize, DataTypes);

const DEFAULT_LEAVE_TYPES = [
  { code: 'CL', name: 'Casual Leave', is_paid: true, max_days_per_year: 12, carry_forward_days: 0, encashable: false },
  { code: 'SL', name: 'Sick Leave', is_paid: true, max_days_per_year: 12, carry_forward_days: 0, encashable: false },
  { code: 'EL', name: 'Earned Leave', is_paid: true, max_days_per_year: 15, carry_forward_days: 30, encashable: true },
];

async function seed() {
  try {
    await sequelize.authenticate();
    const existing = await LeaveType.findOne({ where: { code: 'CL' } });
    if (existing) {
      console.log('Leave types already exist. Skipping seed.');
      process.exit(0);
      return;
    }
    for (const lt of DEFAULT_LEAVE_TYPES) {
      await LeaveType.create(lt);
      console.log('Created leave type:', lt.code, lt.name);
    }
    console.log('Default leave types seeded successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
