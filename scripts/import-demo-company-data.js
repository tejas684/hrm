'use strict';

require('dotenv').config();
const path = require('path');
const fs = require('fs');

const { sequelize } = require('../src/config/db');
const {
  Location,
  Department,
  Designation,
  Grade,
  CostCenter,
  Employee,
  EmployeeJobHistory,
  EmployeeDocument,
} = require('../src/modules/core-hr/models');
const {
  PayComponent,
  EmployeeSalaryStructure,
  PayrollRun,
  PayrollRunEmployee,
  PayrollRunLineItem,
} = require('../src/modules/payroll/models');
const {
  Shift,
  ShiftRoster,
  AttendanceRecord,
  LeaveType,
  LeaveApplication,
  Holiday,
} = require('../src/modules/time-attendance/models');

const DATA_PATH = path.join(__dirname, '..', 'seed-data', 'demo-company-data.json');

function readSeedData() {
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  return JSON.parse(raw);
}

async function upsertOne(Model, where, createPayload, updatePayload, transaction) {
  const [record, created] = await Model.findOrCreate({
    where,
    defaults: createPayload,
    transaction,
  });
  if (!created && updatePayload && Object.keys(updatePayload).length > 0) {
    await record.update(updatePayload, { transaction });
  }
  return { record, created };
}

async function run() {
  const data = readSeedData();
  const tx = await sequelize.transaction();

  const stats = { created: 0, updated: 0 };
  const addStat = (created) => {
    if (created) {
      stats.created += 1;
    } else {
      stats.updated += 1;
    }
  };

  try {
    await sequelize.authenticate();

    const locationByCode = {};
    for (const row of data.company_locations) {
      const payload = { ...row };
      const { record, created } = await upsertOne(Location, { code: row.code }, payload, payload, tx);
      locationByCode[row.code] = record;
      addStat(created);
    }

    const departmentByCode = {};
    for (const row of data.departments) {
      const payload = {
        code: row.code,
        name: row.name,
        parent_department_id: null,
        location_id: row.location_code ? locationByCode[row.location_code].id : null,
        is_active: row.is_active !== false,
      };
      const { record, created } = await upsertOne(Department, { code: row.code }, payload, payload, tx);
      departmentByCode[row.code] = record;
      addStat(created);
    }

    for (const row of data.departments) {
      if (!row.parent_department_code) continue;
      const dep = departmentByCode[row.code];
      const parent = departmentByCode[row.parent_department_code];
      if (dep.parent_department_id !== parent.id) {
        await dep.update({ parent_department_id: parent.id }, { transaction: tx });
      }
    }

    const designationByCode = {};
    for (const row of data.designations) {
      const payload = {
        code: row.code,
        title: row.title,
        department_id: row.department_code ? departmentByCode[row.department_code].id : null,
        level_rank: row.level_rank || null,
        is_active: row.is_active !== false,
      };
      const { record, created } = await upsertOne(Designation, { code: row.code }, payload, payload, tx);
      designationByCode[row.code] = record;
      addStat(created);
    }

    const gradeByCode = {};
    for (const row of data.grades) {
      const payload = {
        code: row.code,
        name: row.name,
        level_order: row.level_order || null,
        is_active: row.is_active !== false,
      };
      const { record, created } = await upsertOne(Grade, { code: row.code }, payload, payload, tx);
      gradeByCode[row.code] = record;
      addStat(created);
    }

    const costCenterByCode = {};
    for (const row of data.cost_centers) {
      const payload = {
        code: row.code,
        name: row.name,
        department_id: row.department_code ? departmentByCode[row.department_code].id : null,
        location_id: row.location_code ? locationByCode[row.location_code].id : null,
        is_active: row.is_active !== false,
      };
      const { record, created } = await upsertOne(CostCenter, { code: row.code }, payload, payload, tx);
      costCenterByCode[row.code] = record;
      addStat(created);
    }

    const employeeByCode = {};
    for (const row of data.employees) {
      const payload = {
        employee_code: row.employee_code,
        first_name: row.first_name,
        last_name: row.last_name,
        email: row.email,
        phone: row.phone,
        join_date: row.join_date,
        employment_type: row.employment_type,
        status: 'active',
        is_active: true,
        department_id: row.department_code ? departmentByCode[row.department_code].id : null,
        designation_id: row.designation_code ? designationByCode[row.designation_code].id : null,
        grade_id: row.grade_code ? gradeByCode[row.grade_code].id : null,
        location_id: row.location_code ? locationByCode[row.location_code].id : null,
        cost_center_id: row.cost_center_code ? costCenterByCode[row.cost_center_code].id : null,
        manager_employee_id: null,
      };

      const { record, created } = await upsertOne(Employee, { employee_code: row.employee_code }, payload, payload, tx);
      employeeByCode[row.employee_code] = record;
      addStat(created);
    }

    for (const row of data.employees) {
      if (!row.manager_employee_code) continue;
      const employee = employeeByCode[row.employee_code];
      const manager = employeeByCode[row.manager_employee_code];
      if (!manager) continue;
      if (employee.manager_employee_id !== manager.id) {
        await employee.update({ manager_employee_id: manager.id }, { transaction: tx });
      }
    }

    for (const row of data.employee_job_history) {
      const employee = employeeByCode[row.employee_code];
      if (!employee) continue;

      const exists = await EmployeeJobHistory.findOne({
        where: { employee_id: employee.id, effective_from: row.effective_from },
        transaction: tx,
      });
      if (!exists) {
        await EmployeeJobHistory.create(
          {
            employee_id: employee.id,
            effective_from: row.effective_from,
            effective_to: row.effective_to,
            department_id: row.department_code ? departmentByCode[row.department_code].id : null,
            designation_id: row.designation_code ? designationByCode[row.designation_code].id : null,
            grade_id: row.grade_code ? gradeByCode[row.grade_code].id : null,
            location_id: row.location_code ? locationByCode[row.location_code].id : null,
            cost_center_id: row.cost_center_code ? costCenterByCode[row.cost_center_code].id : null,
            remarks: row.remarks || null,
          },
          { transaction: tx }
        );
        stats.created += 1;
      }
    }

    for (const row of data.employee_documents) {
      const employee = employeeByCode[row.employee_code];
      if (!employee) continue;

      const exists = await EmployeeDocument.findOne({
        where: {
          employee_id: employee.id,
          document_type: row.document_type,
          document_name: row.document_name,
        },
        transaction: tx,
      });

      if (!exists) {
        await EmployeeDocument.create(
          {
            employee_id: employee.id,
            document_type: row.document_type,
            document_name: row.document_name,
            file_url: row.file_url,
            is_verified: row.is_verified === true,
          },
          { transaction: tx }
        );
        stats.created += 1;
      }
    }

    const payComponentByCode = {};
    for (const row of data.payroll_module.pay_components) {
      const payload = {
        code: row.code,
        name: row.name,
        type: row.type,
        is_statutory: row.is_statutory === true,
        taxable: row.taxable !== false,
        default_percent: row.default_percent ?? null,
        is_active: row.is_active !== false,
      };
      const { record, created } = await upsertOne(PayComponent, { code: row.code }, payload, payload, tx);
      payComponentByCode[row.code] = record;
      addStat(created);
    }

    for (const row of data.payroll_module.employee_salary_structures) {
      const employee = employeeByCode[row.employee_code];
      if (!employee) continue;

      for (const [componentCode, amount] of Object.entries(row.components)) {
        const component = payComponentByCode[componentCode];
        if (!component) continue;

        const existing = await EmployeeSalaryStructure.findOne({
          where: {
            employee_id: employee.id,
            component_id: component.id,
            effective_from: row.effective_from,
          },
          transaction: tx,
        });

        if (!existing) {
          await EmployeeSalaryStructure.create(
            {
              employee_id: employee.id,
              component_id: component.id,
              amount,
              effective_from: row.effective_from,
            },
            { transaction: tx }
          );
          stats.created += 1;
        } else {
          await existing.update({ amount }, { transaction: tx });
          stats.updated += 1;
        }
      }
    }

    const payrollRunByCode = {};
    for (const row of data.payroll_module.payroll_runs) {
      const payload = {
        month: row.month,
        year: row.year,
        status: row.status || 'draft',
        run_date: row.run_date,
        finalized_at: row.finalized_at || null,
      };
      const { record, created } = await upsertOne(PayrollRun, { month: row.month, year: row.year }, payload, payload, tx);
      payrollRunByCode[row.run_code] = record;
      addStat(created);
    }

    for (const row of data.payroll_module.payroll_run_employees) {
      const run = payrollRunByCode[row.run_code];
      const employee = employeeByCode[row.employee_code];
      if (!run || !employee) continue;

      const payload = {
        payroll_run_id: run.id,
        employee_id: employee.id,
        working_days: row.working_days,
        present_days: row.present_days,
        gross_earnings: row.gross_earnings,
        total_deductions: row.total_deductions,
        net_pay: row.net_pay,
        status: row.status || 'calculated',
      };
      const { created } = await upsertOne(
        PayrollRunEmployee,
        { payroll_run_id: run.id, employee_id: employee.id },
        payload,
        payload,
        tx
      );
      addStat(created);
    }

    for (const row of data.payroll_module.payslip_examples) {
      const run = payrollRunByCode[row.run_code];
      const employee = employeeByCode[row.employee_code];
      if (!run || !employee) continue;

      const runEmployee = await PayrollRunEmployee.findOne({
        where: { payroll_run_id: run.id, employee_id: employee.id },
        transaction: tx,
      });
      if (!runEmployee) continue;

      for (const item of row.line_items) {
        const component = payComponentByCode[item.component_code];
        if (!component) continue;

        const existing = await PayrollRunLineItem.findOne({
          where: {
            payroll_run_employee_id: runEmployee.id,
            component_id: component.id,
          },
          transaction: tx,
        });

        if (!existing) {
          await PayrollRunLineItem.create(
            {
              payroll_run_employee_id: runEmployee.id,
              component_id: component.id,
              amount: item.amount,
              component_type: item.component_type,
            },
            { transaction: tx }
          );
          stats.created += 1;
        } else {
          await existing.update(
            { amount: item.amount, component_type: item.component_type },
            { transaction: tx }
          );
          stats.updated += 1;
        }
      }
    }

    const shiftByCode = {};
    for (const row of data.time_attendance_module.shifts) {
      const payload = { ...row };
      const { record, created } = await upsertOne(Shift, { code: row.code }, payload, payload, tx);
      shiftByCode[row.code] = record;
      addStat(created);
    }

    const rosterEmployees = new Set(data.time_attendance_module.attendance_punch_data.map((x) => x.employee_code));
    for (const employeeCode of rosterEmployees) {
      const employee = employeeByCode[employeeCode];
      if (!employee) continue;

      const latestPunch = data.time_attendance_module.attendance_punch_data.find((x) => x.employee_code === employeeCode);
      const shift = shiftByCode[latestPunch.shift_code];
      if (!shift) continue;

      const existing = await ShiftRoster.findOne({
        where: { employee_id: employee.id, shift_id: shift.id, effective_from: '2026-03-01' },
        transaction: tx,
      });
      if (!existing) {
        await ShiftRoster.create(
          {
            employee_id: employee.id,
            shift_id: shift.id,
            effective_from: '2026-03-01',
            location_id: employee.location_id || null,
          },
          { transaction: tx }
        );
        stats.created += 1;
      }
    }

    for (const row of data.time_attendance_module.attendance_punch_data) {
      const employee = employeeByCode[row.employee_code];
      if (!employee) continue;

      const shift = row.shift_code ? shiftByCode[row.shift_code] : null;

      const payload = {
        employee_id: employee.id,
        date: row.date,
        check_in: row.check_in,
        check_out: row.check_out,
        shift_id: shift ? shift.id : null,
        working_minutes: row.working_minutes || 0,
        late_minutes: row.late_minutes || 0,
        early_out_minutes: row.early_out_minutes || 0,
        ot_minutes: row.ot_minutes || 0,
        source: 'manual',
        status: row.status || 'present',
      };
      const { created } = await upsertOne(
        AttendanceRecord,
        { employee_id: employee.id, date: row.date },
        payload,
        payload,
        tx
      );
      addStat(created);
    }

    const leaveTypeByCode = {};
    for (const row of data.time_attendance_module.leave_types) {
      const payload = {
        code: row.code,
        name: row.name,
        is_paid: row.is_paid !== false,
        max_days_per_year: row.max_days_per_year || 0,
        carry_forward_days: row.carry_forward_days || 0,
        encashable: row.encashable === true,
        is_active: true,
      };
      const { record, created } = await upsertOne(LeaveType, { code: row.code }, payload, payload, tx);
      leaveTypeByCode[row.code] = record;
      addStat(created);
    }

    for (const row of data.time_attendance_module.leave_applications) {
      const employee = employeeByCode[row.employee_code];
      const leaveType = leaveTypeByCode[row.leave_type_code];
      if (!employee || !leaveType) continue;

      const payload = {
        employee_id: employee.id,
        leave_type_id: leaveType.id,
        from_date: row.from_date,
        to_date: row.to_date,
        total_days: row.total_days,
        reason: row.reason || null,
        status: row.status || 'pending',
      };
      const { created } = await upsertOne(
        LeaveApplication,
        {
          employee_id: employee.id,
          leave_type_id: leaveType.id,
          from_date: row.from_date,
          to_date: row.to_date,
        },
        payload,
        payload,
        tx
      );
      addStat(created);
    }

    for (const row of data.time_attendance_module.company_holidays) {
      const location = row.location_code ? locationByCode[row.location_code] : null;
      if (!location) continue;

      const payload = {
        location_id: location.id,
        date: row.date,
        name: row.name,
        is_optional: row.is_optional === true,
      };
      const { created } = await upsertOne(
        Holiday,
        { location_id: location.id, date: row.date, name: row.name },
        payload,
        payload,
        tx
      );
      addStat(created);
    }

    await tx.commit();
    console.log('Demo company data import completed.');
    console.log(`Created: ${stats.created}`);
    console.log(`Updated: ${stats.updated}`);
  } catch (error) {
    await tx.rollback();
    console.error('Import failed:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

run();
