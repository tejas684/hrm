import request from '../request';

export const authApi = {
  health: () => request.get('/health', { baseURL: '' }).then((r) => r.data),
  register: (body) => request.post('/auth/register', body).then((r) => r.data),
  bootstrapAdmin: (body, bootstrapSecret) =>
    request.post('/auth/bootstrap-admin', body, { headers: { 'x-bootstrap-secret': bootstrapSecret } }).then((r) => r.data),
  login: (body) => request.post('/auth/login', body).then((r) => r.data),
  login2FA: (body) => request.post('/auth/login/2fa', body).then((r) => r.data),
  refresh: (body) => request.post('/auth/refresh', body).then((r) => r.data),
  logout: (body) => request.post('/auth/logout', body).then((r) => r.data),
  me: () => request.get('/auth/me').then((r) => r.data),
  listUsers: (params) => request.get('/auth/users', { params }).then((r) => r.data),
  getUserById: (id) => request.get(`/auth/users/${id}`).then((r) => r.data),
  updateUser: (id, body) => request.patch(`/auth/users/${id}`, body).then((r) => r.data),
  deleteUser: (id) => request.delete(`/auth/users/${id}`).then((r) => r.data),
  assignRole: (body) => request.post('/auth/assign-role', body).then((r) => r.data),
  listRoles: () => request.get('/auth/roles').then((r) => r.data),
  createRole: (body) => request.post('/auth/roles', body).then((r) => r.data),
  createPermission: (body) => request.post('/auth/permissions', body).then((r) => r.data),
  assignPermissionToRole: (body) => request.post('/auth/roles/assign-permission', body).then((r) => r.data),
  createInvite: (body) => request.post('/auth/invites', body).then((r) => r.data),
  acceptInvite: (body) => request.post('/auth/invites/accept', body).then((r) => r.data),
  forgotPassword: (body) => request.post('/auth/forgot-password', body).then((r) => r.data),
  resetPassword: (body) => request.post('/auth/reset-password', body).then((r) => r.data),
  setupTwoFactor: () => request.post('/auth/2fa/setup').then((r) => r.data),
  enableTwoFactor: (body) => request.post('/auth/2fa/enable', body).then((r) => r.data),
  disableTwoFactor: (body) => request.post('/auth/2fa/disable', body).then((r) => r.data),
};
