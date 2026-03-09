import request from '../request';

export const coreHrApi = {
  // Locations
  listLocations: (params) => request.get('/core-hr/locations', { params }).then((r) => r.data),
  createLocation: (body) => request.post('/core-hr/locations', body).then((r) => r.data),
  updateLocation: (id, body) => request.patch(`/core-hr/locations/${id}`, body).then((r) => r.data),
  deleteLocation: (id) => request.delete(`/core-hr/locations/${id}`).then((r) => r.data),
  // Departments
  listDepartments: (params) => request.get('/core-hr/departments', { params }).then((r) => r.data),
  createDepartment: (body) => request.post('/core-hr/departments', body).then((r) => r.data),
  updateDepartment: (id, body) => request.patch(`/core-hr/departments/${id}`, body).then((r) => r.data),
  deleteDepartment: (id) => request.delete(`/core-hr/departments/${id}`).then((r) => r.data),
  // Designations
  listDesignations: (params) => request.get('/core-hr/designations', { params }).then((r) => r.data),
  createDesignation: (body) => request.post('/core-hr/designations', body).then((r) => r.data),
  updateDesignation: (id, body) => request.patch(`/core-hr/designations/${id}`, body).then((r) => r.data),
  deleteDesignation: (id) => request.delete(`/core-hr/designations/${id}`).then((r) => r.data),
  // Grades
  listGrades: (params) => request.get('/core-hr/grades', { params }).then((r) => r.data),
  createGrade: (body) => request.post('/core-hr/grades', body).then((r) => r.data),
  updateGrade: (id, body) => request.patch(`/core-hr/grades/${id}`, body).then((r) => r.data),
  deleteGrade: (id) => request.delete(`/core-hr/grades/${id}`).then((r) => r.data),
  // Cost centers
  listCostCenters: (params) => request.get('/core-hr/cost-centers', { params }).then((r) => r.data),
  createCostCenter: (body) => request.post('/core-hr/cost-centers', body).then((r) => r.data),
  updateCostCenter: (id, body) => request.patch(`/core-hr/cost-centers/${id}`, body).then((r) => r.data),
  deleteCostCenter: (id) => request.delete(`/core-hr/cost-centers/${id}`).then((r) => r.data),
  // Employees
  listEmployees: (params) => request.get('/core-hr/employees', { params }).then((r) => r.data),
  getEmployeeById: (id) => request.get(`/core-hr/employees/${id}`).then((r) => r.data),
  createEmployee: (body) => request.post('/core-hr/employees', body).then((r) => r.data),
  updateEmployee: (id, body) => request.patch(`/core-hr/employees/${id}`, body).then((r) => r.data),
  updateEmployeeStatus: (id, body) => request.patch(`/core-hr/employees/${id}/status`, body).then((r) => r.data),
  listEmployeeJobHistory: (id) => request.get(`/core-hr/employees/${id}/job-history`).then((r) => r.data),
  addEmployeeJobHistory: (id, body) => request.post(`/core-hr/employees/${id}/job-history`, body).then((r) => r.data),
  listEmployeeDocuments: (id) => request.get(`/core-hr/employees/${id}/documents`).then((r) => r.data),
  addEmployeeDocument: (id, body) => request.post(`/core-hr/employees/${id}/documents`, body).then((r) => r.data),
  updateEmployeeDocument: (employeeId, documentId, body) =>
    request.patch(`/core-hr/employees/${employeeId}/documents/${documentId}`, body).then((r) => r.data),
  deleteEmployeeDocument: (employeeId, documentId) =>
    request.delete(`/core-hr/employees/${employeeId}/documents/${documentId}`).then((r) => r.data),
  listExpiringDocuments: (params) => request.get('/core-hr/documents/expiring', { params }).then((r) => r.data),
};
