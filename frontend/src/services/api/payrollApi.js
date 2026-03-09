import request from '../request';

export const payrollApi = {
  listPayComponents: (params) => request.get('/payroll/pay-components', { params }).then((r) => r.data),
  createPayComponent: (body) => request.post('/payroll/pay-components', body).then((r) => r.data),
  updatePayComponent: (id, body) => request.patch(`/payroll/pay-components/${id}`, body).then((r) => r.data),
  deletePayComponent: (id) => request.delete(`/payroll/pay-components/${id}`).then((r) => r.data),
  listEmployeeSalaryStructures: (employeeId, params) =>
    request.get(`/payroll/employees/${employeeId}/salary-structure`, { params }).then((r) => r.data),
  createEmployeeSalaryStructure: (employeeId, body) =>
    request.post(`/payroll/employees/${employeeId}/salary-structure`, { ...body, employee_id: body.employee_id ?? employeeId }).then((r) => r.data),
  listPayrollRuns: (params) => request.get('/payroll/payroll-runs', { params }).then((r) => r.data),
  getPayrollRunById: (id) => request.get(`/payroll/payroll-runs/${id}`).then((r) => r.data),
  createPayrollRun: (body) => request.post('/payroll/payroll-runs', body).then((r) => r.data),
  calculatePayrollRun: (id) => request.post(`/payroll/payroll-runs/${id}/calculate`).then((r) => r.data),
  finalizePayrollRun: (id) => request.patch(`/payroll/payroll-runs/${id}/finalize`).then((r) => r.data),
  listPayslips: (runId) => request.get(`/payroll/payroll-runs/${runId}/payslips`).then((r) => r.data),
  getPayslipByEmployeeAndRun: (runId, employeeId) =>
    request.get(`/payroll/payroll-runs/${runId}/payslips/${employeeId}`).then((r) => r.data),
  getSalaryRegister: (runId) => request.get(`/payroll/payroll-runs/${runId}/salary-register`).then((r) => r.data),
  getPfConfig: (employeeId) => request.get(`/payroll/employees/${employeeId}/pf-config`).then((r) => r.data),
  updatePfConfig: (employeeId, body) => request.patch(`/payroll/employees/${employeeId}/pf-config`, body).then((r) => r.data),
  getEsiConfig: (employeeId) => request.get(`/payroll/employees/${employeeId}/esi-config`).then((r) => r.data),
  updateEsiConfig: (employeeId, body) => request.patch(`/payroll/employees/${employeeId}/esi-config`, body).then((r) => r.data),
  upsertTaxDeclaration: (body) => request.post('/payroll/tax-declarations', body).then((r) => r.data),
  getTaxDeclaration: (employeeId, financialYear) =>
    request.get(`/payroll/employees/${employeeId}/tax-declarations`, { params: financialYear ? { financial_year: financialYear } : undefined }).then((r) => r.data),
};
