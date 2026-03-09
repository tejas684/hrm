# HRM Admin Panel (Frontend)

React 18 + Vite + Ant Design Pro frontend for the HRM backend.

## Stack

- **React 18** with Vite 7
- **Ant Design** + **@ant-design/pro-components** (ProLayout, ProTable, ProForm, DrawerForm, ModalForm)
- **React Router v6**
- **Axios** (with JWT interceptors and refresh)

## Setup

```bash
npm install
```

## Run

```bash
npm run dev
```

Runs at `http://localhost:5173`. API requests are proxied to `http://localhost:4000` (backend).

## Build

```bash
npm run build
```

## Structure

- `src/services/request.js` – Axios instance; attaches `Authorization: Bearer <token>`, handles 401 refresh and redirect to `/login`
- `src/services/api/` – authApi, coreHrApi, payrollApi, timeAttendanceApi (mirror backend modules)
- `src/contexts/AuthContext.jsx` – login, logout, user, token storage
- `src/layouts/` – ProLayout sidebar and menu config
- `src/pages/` – Login, Dashboard, and per-module pages (auth, core-hr, payroll, time-attendance)

## Auth

1. Log in at `/login` (uses `POST /api/auth/login`).
2. Token and refresh token are stored in `localStorage` and sent via Axios interceptor.
3. On 401, the app tries to refresh; on failure it redirects to `/login`.

Ensure the backend is running on port 4000 and CORS allows `http://localhost:5173`.
