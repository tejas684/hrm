import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import enUS from 'antd/locale/en_US';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/auth/Users';
import Roles from './pages/auth/Roles';
import AuthOps from './pages/auth/AuthOps';
import Locations from './pages/core-hr/Locations';
import Departments from './pages/core-hr/Departments';
import Designations from './pages/core-hr/Designations';
import Grades from './pages/core-hr/Grades';
import CostCenters from './pages/core-hr/CostCenters';
import Employees from './pages/core-hr/Employees';
import EmployeeOps from './pages/core-hr/EmployeeOps';
import ExpiringDocuments from './pages/core-hr/ExpiringDocuments';
import PayComponents from './pages/payroll/PayComponents';
import PayrollRuns from './pages/payroll/PayrollRuns';
import SalaryStructures from './pages/payroll/SalaryStructures';
import Payslips from './pages/payroll/Payslips';
import SalaryRegister from './pages/payroll/SalaryRegister';
import StatutoryConfig from './pages/payroll/StatutoryConfig';
import Shifts from './pages/time-attendance/Shifts';
import Rosters from './pages/time-attendance/Rosters';
import Attendance from './pages/time-attendance/Attendance';
import LeaveTypes from './pages/time-attendance/LeaveTypes';
import LeaveApplications from './pages/time-attendance/LeaveApplications';
import OtRules from './pages/time-attendance/OtRules';
import OtRequests from './pages/time-attendance/OtRequests';
import Holidays from './pages/time-attendance/Holidays';
import ShiftSwaps from './pages/time-attendance/ShiftSwaps';
import TimeAttendanceOps from './pages/time-attendance/TimeAttendanceOps';
import Health from './pages/system/Health';

function App() {
  return (
    <ConfigProvider
      locale={{
        ...enUS,
        Table: { ...enUS.Table, emptyText: 'No data yet. Add your first item to get started.' },
        Empty: { description: 'No data yet. Add your first item to get started.' },
      }}
      theme={{
        token: {
          colorPrimary: '#6366f1',
          colorPrimaryHover: '#4f46e5',
          colorPrimaryActive: '#4338ca',
          borderRadius: 8,
          colorBgLayout: '#e8ecf2',
          colorBgContainer: '#fafbfc',
          colorBorder: '#e2e8f0',
          colorBorderSecondary: '#cbd5e1',
          colorFillSecondary: '#f1f5f9',
          colorTextHeading: '#0f172a',
          colorText: '#334155',
          colorTextSecondary: '#64748b',
          colorLink: '#6366f1',
          colorLinkHover: '#4f46e5',
          boxShadowSecondary: '0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)',
        },
        components: {
          Table: {
            headerBg: '#334155',
            headerColor: '#f8fafc',
            rowHoverBg: 'rgba(99, 102, 241, 0.06)',
            borderRadius: 8,
            cellPaddingBlock: 14,
            cellPaddingInline: 16,
          },
          Card: {
            borderRadiusLG: 14,
            boxShadowTertiary: '0 4px 14px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.04)',
          },
          Button: {
            borderRadius: 8,
            primaryShadow: '0 2px 8px rgba(99, 102, 241, 0.35)',
          },
          Input: {
            borderRadius: 8,
            activeBorderColor: '#6366f1',
            hoverBorderColor: '#6366f1',
          },
          Form: {
            labelColor: '#334155',
          },
          Select: {
            optionSelectedBg: 'rgba(99, 102, 241, 0.08)',
          },
        },
      }}
    >
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="auth" element={<Navigate to="/auth/users" replace />} />
              <Route path="auth/users" element={<Users />} />
              <Route path="auth/roles" element={<Roles />} />
              <Route path="auth/operations" element={<AuthOps />} />
              <Route path="core-hr" element={<Navigate to="/core-hr/locations" replace />} />
              <Route path="core-hr/locations" element={<Locations />} />
              <Route path="core-hr/departments" element={<Departments />} />
              <Route path="core-hr/designations" element={<Designations />} />
              <Route path="core-hr/grades" element={<Grades />} />
              <Route path="core-hr/cost-centers" element={<CostCenters />} />
              <Route path="core-hr/employees" element={<Employees />} />
              <Route path="core-hr/employee-ops" element={<EmployeeOps />} />
              <Route path="core-hr/expiring-documents" element={<ExpiringDocuments />} />
              <Route path="payroll" element={<Navigate to="/payroll/pay-components" replace />} />
              <Route path="payroll/pay-components" element={<PayComponents />} />
              <Route path="payroll/payroll-runs" element={<PayrollRuns />} />
              <Route path="payroll/salary-structures" element={<SalaryStructures />} />
              <Route path="payroll/payslips" element={<Payslips />} />
              <Route path="payroll/salary-register" element={<SalaryRegister />} />
              <Route path="payroll/statutory-config" element={<StatutoryConfig />} />
              <Route path="time-attendance" element={<Navigate to="/time-attendance/shifts" replace />} />
              <Route path="time-attendance/shifts" element={<Shifts />} />
              <Route path="time-attendance/rosters" element={<Rosters />} />
              <Route path="time-attendance/attendance" element={<Attendance />} />
              <Route path="time-attendance/leave-types" element={<LeaveTypes />} />
              <Route path="time-attendance/leave-applications" element={<LeaveApplications />} />
              <Route path="time-attendance/ot-rules" element={<OtRules />} />
              <Route path="time-attendance/ot-requests" element={<OtRequests />} />
              <Route path="time-attendance/holidays" element={<Holidays />} />
              <Route path="time-attendance/operations" element={<TimeAttendanceOps />} />
              <Route path="time-attendance/shift-swaps" element={<ShiftSwaps />} />
              <Route path="system" element={<Navigate to="/system/health" replace />} />
              <Route path="system/health" element={<Health />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
