# HRM Management

Node.js backend for the HRM service. It provides authentication, role-based access control, core HR, payroll, and time & attendance APIs.

## Tech stack

- **Runtime:** Node.js  
- **Framework:** Express 5  
- **Database:** MySQL 2  
- **ORM:** Sequelize  
- **Auth:** JWT, bcrypt, 2FA (TOTP via otplib)  
- **API docs:** Swagger (swagger-jsdoc + swagger-ui-express)  
- **Other:** nodemailer (password reset/invites), express-rate-limit  

## Features

- **Auth:** Register, login, refresh token, logout, forgot/reset password, invite flow, bootstrap admin  
- **2FA:** TOTP setup, enable/disable  
- **RBAC:** Roles, permissions, assign role, assign permissions to roles  
- **Core HR:** Employees, departments, designations, grades, locations, cost centers, documents, job history  
- **Payroll:** Salary structure, pay components, tax/PF/ESI config, payroll runs  
- **Time & attendance:** Shifts, rosters, attendance, leave types/balances/applications, OT rules/requests, holidays, late/early rules, shift swaps  

## Prerequisites

- Node.js (v18+ recommended)  
- MySQL (e.g. 8.x)  
- (Optional) SMTP for password reset and invite emails  

## Setup

1. **Clone and install**

   ```bash
   cd hrmmanagement
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set values (see [Environment variables](#environment-variables)):

   ```bash
   cp .env.example .env
   ```

   Required at minimum: `JWT_SECRET`, and DB settings (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`).

3. **Database**

   - Create the MySQL database (e.g. `hrm_db`).  
   - Run migrations:

   ```bash
   npx sequelize-cli db:migrate
   ```

4. **Optional: bootstrap admin**

   With `BOOTSTRAP_ADMIN_ENABLED=true` and a valid `BOOTSTRAP_ADMIN_SECRET`, call `POST /api/auth/bootstrap-admin` once to create the initial admin (see API docs for body).

## Scripts

| Command     | Description                |
|------------|----------------------------|
| `npm start` | Run server (production)    |
| `npm run dev` | Run with nodemon (development) |

Default port: **4000** (override with `PORT` in `.env`).

## API

- **Health:** `GET /health`  
- **Swagger UI:** `http://localhost:4000/api-docs` (set `SWAGGER_SERVER_URL` / `APP_PUBLIC_URL` if needed)  
- **Base paths:**
  - `/api/auth` – auth, users, roles, permissions, invites  
  - `/api/core-hr` – employees, departments, designations, etc.  
  - `/api/payroll` – payroll runs, salary structure, etc.  
  - `/api/time-attendance` – shifts, attendance, leave, OT, etc.  

Protected routes use `Authorization: Bearer <access_token>`.

## Environment variables

| Variable | Description |
|----------|-------------|
| `NODE_ENV` | `development` / `production` |
| `PORT` | Server port (default `4000`) |
| `DB_*` | MySQL connection and options |
| `DB_SYNC` | Set `true` to sync Sequelize schema on startup (dev only; prefer migrations in prod) |
| `JWT_SECRET` | **Required.** Secret for signing JWTs |
| `JWT_EXPIRES_IN` | Access token expiry (e.g. `1h`) |
| `REFRESH_TOKEN_EXPIRES_DAYS` | Refresh token validity |
| `RESET_TOKEN_EXPIRES_MINUTES` | Password reset token validity |
| `INVITE_TOKEN_EXPIRES_HOURS` | Invite link validity |
| `ALLOW_PUBLIC_REGISTER` | Allow open registration |
| `BOOTSTRAP_ADMIN_*` | Bootstrap first admin user |
| `AUTH_RATE_LIMIT_*` / `LOGIN_RATE_LIMIT_*` | Rate limit windows and max requests |
| `SMTP_*` | SMTP for password reset and **invite emails**. Real delivery requires `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` (e.g. Gmail, Mailtrap, SendGrid). |
| `ALLOW_ETHEREAL_EMAIL_FALLBACK` | Development-only fallback. Set `true` to send preview-only emails via Ethereal when SMTP is missing. Default `false`. |
| `APP_PUBLIC_URL` | URL used in invite links (e.g. your app URL). Set so invite emails open the correct app. |
| `SWAGGER_SERVER_URL` | Used in Swagger UI only |

See `.env.example` for a full list and defaults.

## Project structure (high level)

```
src/
├── app.js              # Express app, routes, error handling
├── server.js           # DB connect, optional sync, start server
├── config/             # DB, Sequelize CLI, Swagger
├── middleware/         # auth, RBAC, rate limit, audit, error
├── utils/              # AppError, etc.
└── modules/
    ├── auth/           # Users, roles, permissions, invites, 2FA, migrations
    ├── core-hr/        # Employees, departments, designations, etc.
    ├── payroll/        # Payroll runs, salary, tax/PF/ESI
    └── time-attendance/ # Shifts, attendance, leave, OT, holidays
```

Migrations and Sequelize config live under `src/modules/auth/` (see `.sequelizerc`).

## License

ISC
