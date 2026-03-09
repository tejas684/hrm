# HRM Management System – Backend Technical Report

**Project:** HRM (Human Resource Management) Backend Service  
**Purpose:** Technical report of the backend for academic submission.

---

## 1. Introduction

This project is an **HRM Backend API**. It includes modules for employee data, payroll, time & attendance, and authentication/authorization. The backend runs as a **REST API** and serves data to a frontend (e.g. React/Vite) that consumes these APIs.

---

## 2. Technology Stack

| Category | Technology | Version / Use |
|----------|------------|----------------|
| **Runtime** | Node.js | JavaScript server-side |
| **Framework** | Express.js | ^5.1.0 – REST API, routing, middleware |
| **Database** | MySQL | Relational DB (via mysql2 driver) |
| **ORM** | Sequelize | ^6.37.7 – DB models, migrations, relations |
| **Authentication** | JWT (jsonwebtoken) | Access + Refresh tokens |
| **Password Hashing** | bcrypt | ^6.0.0 |
| **2FA (OTP)** | otplib, speakeasy | TOTP-based two-factor auth |
| **Email** | Nodemailer | Password reset, invites |
| **Security** | cors, express-rate-limit | CORS, rate limiting |
| **API Docs** | Swagger (swagger-jsdoc, swagger-ui-express) | OpenAPI 3.0, `/api-docs` |
| **Environment** | dotenv | `.env` for config (DB, JWT, etc.) |
| **Dev** | nodemon | Auto-restart in development |

**Summary:** The backend is built on **Node.js + Express + MySQL + Sequelize**. It uses JWT, 2FA, RBAC, and audit logging for authentication and security.

---

## 3. Backend Architecture

### 3.1 Entry Points

- **`src/server.js`** – Server startup: DB connection, optional schema sync, `app.listen(PORT)`.
- **`src/app.js`** – Express app: CORS, JSON body parser, routes, error handlers, Swagger UI.

### 3.2 Folder Structure

```
src/
├── app.js                 # Express app, routes, middleware
├── server.js              # Bootstrap: DB, sync, listen
├── config/
│   ├── db.js              # Sequelize + MySQL connection
│   ├── swagger.js         # Swagger/OpenAPI spec
│   └── sequelize-cli.js   # Migrations config
├── middleware/
│   ├── auth.middleware.js # JWT verify, req.user
│   ├── rbac.middleware.js # requirePermission, requireRole
│   ├── audit.middleware.js# Audit log for sensitive actions
│   ├── rate-limit.middleware.js # Rate limiting
│   └── error.middleware.js# 404, global error handler
├── utils/
│   └── app-error.js       # Custom AppError class
└── modules/
    ├── auth/              # Users, roles, permissions, 2FA, invites
    ├── core-hr/           # Locations, departments, employees, documents
    ├── payroll/           # Pay components, salary, payroll runs, PF/ESI/Tax
    └── time-attendance/   # Shifts, attendance, leave, holidays, OT
```

Each module contains **routes**, **controllers**, **services**, **models**, and **validators** where applicable.

---

## 4. Modules & Features

### 4.1 Auth Module (`/api/auth`)

- **Authentication:** Register, Login, JWT access + refresh token, Logout (refresh revoke).
- **Password:** Forgot password (email), Reset password (token).
- **2FA:** Setup TOTP, Enable/Disable 2FA, Login with 2FA code.
- **RBAC (Role-Based Access Control):**
  - Roles and Permissions (create, list, assign permission to role).
  - Assign role to user (assign-role).
  - Users list, get user by id, update user, delete user (Super Admin only).
- **Invites:** Create invite (email + role), Accept invite (token + password).
- **Bootstrap:** First-time Super Admin creation (with header secret).

**Files:** `auth.routes.js`, `auth.controller.js`, `auth.service.js`, `auth.validator.js`, auth models (User, Role, Permission, UserRole, RolePermission, RefreshToken, PasswordResetToken, UserInvite, AuditLog).

---

### 4.2 Core HR Module (`/api/core-hr`)

- **Organization Structure:**
  - **Locations** – Create, List, Update, Delete.
  - **Departments** – Create, List, Update, Delete (parent_department, location).
  - **Designations** – Create, List, Update, Delete (department, level_rank).
  - **Grades** – Create, List, Update, Delete.
  - **Cost Centers** – Create, List, Update, Delete (department, location).
- **Employees:**
  - Create, List, Get by ID, Update.
  - Status update (active / inactive / separated).
  - **Job History** – List, Add (effective_from/to, department, designation, grade, location, cost_center, manager).
  - **Documents** – Add, List, Update, Delete document metadata (type, name, file_url, version, issue/expiry, verified).
- **Reports:** Expiring documents list (query param: days).

**Permissions used:** `VIEW_ORG_STRUCTURE`, `MANAGE_ORG_STRUCTURE`, `VIEW_EMPLOYEE`, `CREATE_EMPLOYEE`, `UPDATE_EMPLOYEE`, `MANAGE_EMPLOYEE_STATUS`, `VIEW_EMPLOYEE_DOCUMENT`, `MANAGE_EMPLOYEE_DOCUMENT`.

---

### 4.3 Payroll Module (`/api/payroll`)

- **Pay Components** – Create, List, Update, Delete (code, name, type: earning/deduction, statutory, taxable, default_percent).
- **Employee Salary Structure** – Add component-wise amount, effective_from/to; List (optional as_of date).
- **Payroll Runs:**
  - Create (month, year, run_date), List, Get by ID.
  - Calculate payroll run.
  - Finalize payroll run.
  - List payslips for run, Get payslip by employee + run.
  - Salary register for run.
- **Statutory:**
  - **PF Config** – Get/Update per employee.
  - **ESI Config** – Get/Update per employee.
  - **Tax Declarations** – Upsert (financial_year, section_80c, hra_exemption, etc.); Get by employee.

**Permissions:** `VIEW_PAYROLL`, `MANAGE_PAY_COMPONENTS`, `MANAGE_SALARY_STRUCTURE`, `RUN_PAYROLL`, `MANAGE_STATUTORY_CONFIG`, `VIEW_PAYSLIPS` (in Swagger/docs).

---

### 4.4 Time & Attendance Module (`/api/time-attendance`)

- **Shifts** – Create, List, Get by ID, Update, Delete (code, name, start_time, end_time, break_minutes, grace in/out, night_shift).
- **Shift Rosters** – Assign roster, List rosters.
- **Attendance** – Punch in/out, List attendance (filters: employee_id, from_date, to_date), Get by employee + date.
- **Late/Early Rules** – List, Create, Update.
- **OT Rules** – Create, List, Update, Delete.
- **OT Requests** – Create, List, Approve, Reject.
- **Leave Types** – Create, List, Update, Delete.
- **Leave Balances** – Init balance, Get by employee.
- **Leave Applications** – Create, List, Approve, Reject.
- **Holidays** – Create, List, Update, Delete (location_id, optional).
- **Shift Swap Requests** – Create, List, Approve, Reject.

**Permissions:** `VIEW_ATTENDANCE`, `MANAGE_SHIFTS`, `MANAGE_OT_RULES`, `APPROVE_OT`, `MANAGE_LEAVE_TYPES`, `APPROVE_LEAVE`, `MANAGE_HOLIDAYS`.

---

## 5. Database

**Database:** MySQL  
**ORM:** Sequelize (migrations in `src/modules/auth/migrations/`).

### 5.1 Tables

**Auth & Security:**  
`users`, `roles`, `permissions`, `user_roles`, `role_permissions`, `refresh_tokens`, `password_reset_tokens`, `user_invites`, `audit_logs`

**Core HR:**  
`locations`, `departments`, `designations`, `grades`, `cost_centers`, `employees`, `employee_job_histories`, `employee_documents`

**Payroll:**  
`pay_components`, `employee_salary_structures`, `payroll_runs`, `payroll_run_employees`, `payroll_run_line_items`, `employee_pf_configs`, `employee_esi_configs`, `employee_tax_declarations`

**Time & Attendance:**  
`shifts`, `shift_rosters`, `attendance_records`, `late_early_rules`, `ot_rules`, `ot_requests`, `leave_types`, `leave_balances`, `leave_applications`, `holidays`, `shift_swap_requests`

Running migrations in order creates all tables; seed migrations populate data such as permissions and leave types.

---

## 6. API Overview

- **Base URL:** `http://localhost:4000` (or `process.env.PORT`).
- **Health:** `GET /health` – service health check.
- **API Docs:** `GET /api-docs` – Swagger UI (documentation for all endpoints).
- **Prefixes:**
  - `/api/auth` – Auth, users, roles, permissions, invites, 2FA.
  - `/api/core-hr` – Locations, departments, designations, grades, cost centers, employees, job history, documents.
  - `/api/payroll` – Pay components, salary structure, payroll runs, payslips, PF/ESI, tax declarations.
  - `/api/time-attendance` – Shifts, rosters, attendance, OT, leave, holidays, shift swap.

Most endpoints require a **JWT Bearer token** and **permission/role** checks.

---

## 7. Security

- **JWT:** Access token + refresh token; refresh token is revoked on logout.
- **CORS:** Configured origin (APP_PUBLIC_URL, localhost in dev).
- **Rate limiting:** Applied on auth endpoints (login, register, refresh, forgot-password, etc.).
- **RBAC:** Each sensitive route uses `requirePermission(...)` or `requireRole('Super Admin')`.
- **Audit:** Critical actions (assign role, create invite, create/update/delete org, employee, payroll, etc.) are written to the audit log.
- **2FA:** Optional TOTP-based two-factor authentication.
- **Password:** bcrypt hashing; forgot/reset flow using tokens.

---

## 8. Summary

| Item | Description |
|------|-------------|
| **Project** | HRM Backend – REST API for HR, Payroll, Time & Attendance |
| **Tech** | Node.js, Express 5, MySQL, Sequelize, JWT, Swagger |
| **Modules** | Auth (with 2FA & RBAC), Core HR, Payroll, Time & Attendance |
| **Database** | 30+ tables via Sequelize migrations |
| **API** | REST; documented in Swagger at `/api-docs` |
| **Security** | JWT, CORS, rate limit, RBAC, audit log, 2FA |

The backend implements **Authentication, Authorization (RBAC), Core HR (employees, org structure, documents), Payroll (salary, payroll run, PF/ESI/Tax), and Time & Attendance (shifts, attendance, leave, OT, holidays)**. This report can be used to explain the backend’s technology, architecture, and features for academic submission.

---

*Report generated for academic submission – HRM Management Backend.*
