'use strict';

const swaggerJsdoc = require('swagger-jsdoc');

const port = Number(process.env.PORT) || 4000;
const serverUrl = process.env.SWAGGER_SERVER_URL || `http://localhost:${port}`;

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'HRM Auth API',
      version: '1.0.0',
      description: 'Interactive docs for authentication and authorization endpoints.',
    },
    servers: [
      {
        url: serverUrl,
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        RegisterRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'employee@company.com' },
            password: { type: 'string', minLength: 8, example: 'Password@123' },
          },
        },
        BootstrapAdminRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'admin@company.com' },
            password: { type: 'string', minLength: 8, example: 'Password@123' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'employee@company.com' },
            password: { type: 'string', example: 'Password@123' },
          },
        },
        AssignRoleRequest: {
          type: 'object',
          required: ['user_id', 'role_name'],
          properties: {
            user_id: { type: 'integer', example: 2 },
            role_name: { type: 'string', example: 'Manager' },
          },
        },
        RefreshRequest: {
          type: 'object',
          required: ['refresh_token'],
          properties: {
            refresh_token: { type: 'string', example: 'jwt-refresh-token' },
          },
        },
        ResetPasswordRequest: {
          type: 'object',
          required: ['email'],
          properties: {
            email: { type: 'string', format: 'email', example: 'employee@company.com' },
          },
        },
        ResetPasswordConfirmRequest: {
          type: 'object',
          required: ['token', 'password'],
          properties: {
            token: { type: 'string', example: 'reset-token' },
            password: { type: 'string', minLength: 8, example: 'NewPassword@123' },
          },
        },
        TwoFARequest: {
          type: 'object',
          required: ['code'],
          properties: {
            code: { type: 'string', example: '123456' },
          },
        },
        Login2FARequest: {
          type: 'object',
          required: ['temp_token', 'code'],
          properties: {
            temp_token: { type: 'string', example: 'temporary-2fa-jwt' },
            code: { type: 'string', example: '123456' },
          },
        },
        InviteCreateRequest: {
          type: 'object',
          required: ['email', 'role_name'],
          properties: {
            email: { type: 'string', format: 'email', example: 'new.employee@company.com' },
            role_name: { type: 'string', example: 'Employee' },
          },
        },
        InviteAcceptRequest: {
          type: 'object',
          required: ['invite_token', 'password'],
          properties: {
            invite_token: { type: 'string', example: 'invite-token' },
            password: { type: 'string', minLength: 8, example: 'Password@123' },
          },
        },
        CreateRoleRequest: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', example: 'Finance Manager' },
            description: { type: 'string', example: 'Handles finance team operations' },
          },
        },
        CreatePermissionRequest: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', example: 'VIEW_PAYSLIPS' },
            description: { type: 'string', example: 'Can view payslips' },
          },
        },
        AssignPermissionRequest: {
          type: 'object',
          required: ['role_name', 'permission_name'],
          properties: {
            role_name: { type: 'string', example: 'HR' },
            permission_name: { type: 'string', example: 'VIEW_PAYSLIPS' },
          },
        },
        UpdateUserRequest: {
          type: 'object',
          properties: {
            email: { type: 'string', format: 'email', example: 'updated.employee@company.com' },
            password: { type: 'string', minLength: 8, example: 'NewPassword@123' },
            is_active: { type: 'boolean', example: true },
            force_password_change: { type: 'boolean', example: false },
            is_locked: { type: 'boolean', example: false },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Invalid or expired token.' },
          },
        },
      },
    },
    paths: {
      '/health': {
        get: {
          tags: ['System'],
          summary: 'Health check',
          responses: {
            200: {
              description: 'Service is healthy',
            },
          },
        },
      },
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register new user',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RegisterRequest' },
              },
            },
          },
          responses: {
            201: { description: 'User registered' },
            403: { description: 'Public registration disabled' },
            400: {
              description: 'Validation error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                },
              },
            },
            409: { description: 'Email already in use' },
          },
        },
      },
      '/api/auth/bootstrap-admin': {
        post: {
          tags: ['Auth'],
          summary: 'Bootstrap first Super Admin using secret',
          parameters: [
            {
              in: 'header',
              name: 'x-bootstrap-secret',
              required: true,
              schema: { type: 'string' },
              description: 'Secret used to authorize one-time super admin bootstrap',
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/BootstrapAdminRequest' },
              },
            },
          },
          responses: {
            201: { description: 'Super admin created' },
            401: { description: 'Invalid bootstrap secret' },
            403: { description: 'Bootstrap endpoint disabled' },
            409: { description: 'Super admin already exists' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login and receive JWT',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginRequest' },
              },
            },
          },
          responses: {
            200: { description: 'Login successful (returns token)' },
            401: { description: 'Invalid credentials' },
          },
        },
      },
      '/api/auth/login/2fa': {
        post: {
          tags: ['Auth'],
          summary: 'Complete login with 2FA code',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Login2FARequest' },
              },
            },
          },
          responses: {
            200: { description: 'Login successful' },
            401: { description: 'Invalid token or 2FA code' },
          },
        },
      },
      '/api/auth/refresh': {
        post: {
          tags: ['Auth'],
          summary: 'Refresh access token using refresh token',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RefreshRequest' },
              },
            },
          },
          responses: {
            200: { description: 'Token refreshed' },
            401: { description: 'Invalid or revoked refresh token' },
          },
        },
      },
      '/api/auth/logout': {
        post: {
          tags: ['Auth'],
          summary: 'Logout and revoke refresh token',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RefreshRequest' },
              },
            },
          },
          responses: {
            200: { description: 'Logged out' },
          },
        },
      },
      '/api/auth/forgot-password': {
        post: {
          tags: ['Auth'],
          summary: 'Request reset password link',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ResetPasswordRequest' },
              },
            },
          },
          responses: {
            200: { description: 'Reset email dispatched if account exists' },
          },
        },
      },
      '/api/auth/reset-password': {
        post: {
          tags: ['Auth'],
          summary: 'Reset password using token',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ResetPasswordConfirmRequest' },
              },
            },
          },
          responses: {
            200: { description: 'Password reset successful' },
            400: { description: 'Invalid token or invalid password' },
          },
        },
      },
      '/api/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Get current user profile and permissions',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Current user details' },
            401: {
              description: 'Missing/invalid token',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' },
                },
              },
            },
          },
        },
      },
      '/api/auth/2fa/setup': {
        post: {
          tags: ['Auth'],
          summary: 'Generate 2FA secret and OTP URL',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: '2FA setup payload returned' },
          },
        },
      },
      '/api/auth/2fa/enable': {
        post: {
          tags: ['Auth'],
          summary: 'Enable 2FA for current user',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/TwoFARequest' },
              },
            },
          },
          responses: {
            200: { description: '2FA enabled' },
          },
        },
      },
      '/api/auth/2fa/disable': {
        post: {
          tags: ['Auth'],
          summary: 'Disable 2FA for current user',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/TwoFARequest' },
              },
            },
          },
          responses: {
            200: { description: '2FA disabled' },
          },
        },
      },
      '/api/auth/assign-role': {
        post: {
          tags: ['RBAC'],
          summary: 'Assign role to a user',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AssignRoleRequest' },
              },
            },
          },
          responses: {
            200: { description: 'Role assigned' },
            403: { description: 'Forbidden' },
          },
        },
      },
      '/api/auth/users': {
        get: {
          tags: ['RBAC'],
          summary: 'List users with roles',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Users list' },
            403: { description: 'Forbidden' },
          },
        },
      },
      '/api/auth/invites': {
        post: {
          tags: ['RBAC'],
          summary: 'Create invite for a new user',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/InviteCreateRequest' },
              },
            },
          },
          responses: {
            201: { description: 'Invite created' },
            403: { description: 'Forbidden' },
          },
        },
      },
      '/api/auth/invites/accept': {
        post: {
          tags: ['RBAC'],
          summary: 'Accept invite and create account',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/InviteAcceptRequest' },
              },
            },
          },
          responses: {
            201: { description: 'Invite accepted' },
            400: { description: 'Invalid or expired invite token' },
          },
        },
      },
      '/api/auth/roles': {
        get: {
          tags: ['RBAC'],
          summary: 'List roles with permissions',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Roles list' },
            403: { description: 'Forbidden' },
          },
        },
        post: {
          tags: ['RBAC'],
          summary: 'Create role',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateRoleRequest' },
              },
            },
          },
          responses: {
            201: { description: 'Role created' },
            409: { description: 'Role already exists' },
          },
        },
      },
      '/api/auth/permissions': {
        post: {
          tags: ['RBAC'],
          summary: 'Create permission',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreatePermissionRequest' },
              },
            },
          },
          responses: {
            201: { description: 'Permission created' },
            409: { description: 'Permission already exists' },
          },
        },
      },
      '/api/auth/roles/assign-permission': {
        post: {
          tags: ['RBAC'],
          summary: 'Assign permission to role',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AssignPermissionRequest' },
              },
            },
          },
          responses: {
            200: { description: 'Permission assigned to role' },
          },
        },
      },
      '/api/auth/users/{id}': {
        patch: {
          tags: ['RBAC'],
          summary: 'Update user (Super Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: 'path',
              name: 'id',
              required: true,
              schema: { type: 'integer', example: 2 },
              description: 'Target user id',
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UpdateUserRequest' },
              },
            },
          },
          responses: {
            200: { description: 'User updated' },
            400: { description: 'Invalid request' },
            403: { description: 'Forbidden (requires Super Admin role)' },
            404: { description: 'User not found' },
            409: { description: 'Email already in use' },
          },
        },
        delete: {
          tags: ['RBAC'],
          summary: 'Delete user (Super Admin only)',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: 'path',
              name: 'id',
              required: true,
              schema: { type: 'integer', example: 2 },
              description: 'Target user id',
            },
          ],
          responses: {
            200: { description: 'User deleted' },
            400: { description: 'Invalid request' },
            403: { description: 'Forbidden (requires Super Admin role)' },
            404: { description: 'User not found' },
          },
        },
      },
    },
  },
  apis: [],
};

Object.assign(options.definition.components.schemas, {
  CoreHrLocationRequest: {
    type: 'object',
    required: ['code', 'name'],
    properties: {
      code: { type: 'string', example: 'PUNE-HQ' },
      name: { type: 'string', example: 'Pune Head Office' },
      address_line1: { type: 'string', example: 'Baner Road' },
      city: { type: 'string', example: 'Pune' },
      state: { type: 'string', example: 'Maharashtra' },
      country: { type: 'string', example: 'India' },
      postal_code: { type: 'string', example: '411045' },
      is_active: { type: 'boolean', example: true },
    },
  },
  CoreHrDepartmentRequest: {
    type: 'object',
    required: ['code', 'name'],
    properties: {
      code: { type: 'string', example: 'HR' },
      name: { type: 'string', example: 'Human Resources' },
      parent_department_id: { type: 'integer', example: 1 },
      location_id: { type: 'integer', example: 1 },
      is_active: { type: 'boolean', example: true },
    },
  },
  CoreHrDesignationRequest: {
    type: 'object',
    required: ['code', 'title'],
    properties: {
      code: { type: 'string', example: 'SSE' },
      title: { type: 'string', example: 'Senior Software Engineer' },
      department_id: { type: 'integer', example: 2 },
      level_rank: { type: 'integer', example: 5 },
      is_active: { type: 'boolean', example: true },
    },
  },
  CoreHrGradeRequest: {
    type: 'object',
    required: ['code', 'name'],
    properties: {
      code: { type: 'string', example: 'G5' },
      name: { type: 'string', example: 'Grade 5' },
      level_order: { type: 'integer', example: 5 },
      is_active: { type: 'boolean', example: true },
    },
  },
  CoreHrCostCenterRequest: {
    type: 'object',
    required: ['code', 'name'],
    properties: {
      code: { type: 'string', example: 'CC-OPS-01' },
      name: { type: 'string', example: 'Operations Cost Center' },
      department_id: { type: 'integer', example: 2 },
      location_id: { type: 'integer', example: 1 },
      is_active: { type: 'boolean', example: true },
    },
  },
  CoreHrEmployeeRequest: {
    type: 'object',
    required: ['employee_code', 'first_name', 'last_name', 'email', 'join_date', 'employment_type'],
    properties: {
      employee_code: { type: 'string', example: 'EMP-0001' },
      user_id: { type: 'integer', nullable: true, example: null },
      first_name: { type: 'string', example: 'Tejas' },
      last_name: { type: 'string', example: 'Patil' },
      email: { type: 'string', format: 'email', example: 'tejas.patil@company.com' },
      phone: { type: 'string', example: '9876543210' },
      dob: { type: 'string', format: 'date', example: '1997-08-15' },
      join_date: { type: 'string', format: 'date', example: '2026-03-01' },
      employment_type: { type: 'string', example: 'full-time' },
      status: { type: 'string', example: 'active' },
      manager_employee_id: { type: 'integer', nullable: true, example: null },
      department_id: { type: 'integer', nullable: true, example: null },
      designation_id: { type: 'integer', nullable: true, example: null },
      grade_id: { type: 'integer', nullable: true, example: null },
      location_id: { type: 'integer', nullable: true, example: null },
      cost_center_id: { type: 'integer', nullable: true, example: null },
    },
  },
  CoreHrEmployeeStatusRequest: {
    type: 'object',
    required: ['status'],
    properties: {
      status: { type: 'string', enum: ['active', 'inactive', 'separated'], example: 'inactive' },
    },
  },
  CoreHrEmployeeJobHistoryRequest: {
    type: 'object',
    required: ['effective_from'],
    properties: {
      effective_from: { type: 'string', format: 'date', example: '2026-04-01' },
      effective_to: { type: 'string', format: 'date', example: '2026-12-31' },
      department_id: { type: 'integer', nullable: true, example: null },
      designation_id: { type: 'integer', nullable: true, example: null },
      grade_id: { type: 'integer', nullable: true, example: null },
      location_id: { type: 'integer', nullable: true, example: null },
      cost_center_id: { type: 'integer', nullable: true, example: null },
      manager_employee_id: { type: 'integer', nullable: true, example: null },
      remarks: { type: 'string', example: 'Annual promotion cycle movement' },
    },
  },
  CoreHrEmployeeDocumentRequest: {
    type: 'object',
    required: ['document_type', 'document_name', 'file_url'],
    properties: {
      document_type: { type: 'string', example: 'offer-letter' },
      document_name: { type: 'string', example: 'Offer Letter - FY26' },
      file_url: { type: 'string', example: 'https://files.company.com/docs/offer-letter-emp-1.pdf' },
      version_no: { type: 'integer', example: 1 },
      issue_date: { type: 'string', format: 'date', example: '2026-03-01' },
      expiry_date: { type: 'string', format: 'date', example: '2028-03-01' },
      is_verified: { type: 'boolean', example: false },
      metadata_json: { type: 'object', additionalProperties: true },
    },
  },
  PayrollPayComponentRequest: {
    type: 'object',
    required: ['code', 'name', 'type'],
    properties: {
      code: { type: 'string', example: 'BASIC' },
      name: { type: 'string', example: 'Basic Salary' },
      type: { type: 'string', enum: ['earning', 'deduction'], example: 'earning' },
      is_statutory: { type: 'boolean', example: false },
      taxable: { type: 'boolean', example: true },
      default_percent: { type: 'number', example: null },
      is_active: { type: 'boolean', example: true },
    },
  },
  PayrollSalaryStructureRequest: {
    type: 'object',
    required: ['component_id', 'amount', 'effective_from'],
    properties: {
      component_id: { type: 'integer', example: 1 },
      amount: { type: 'number', example: 50000 },
      effective_from: { type: 'string', format: 'date', example: '2026-03-01' },
      effective_to: { type: 'string', format: 'date', example: null },
    },
  },
  PayrollRunRequest: {
    type: 'object',
    required: ['month', 'year'],
    properties: {
      month: { type: 'integer', minimum: 1, maximum: 12, example: 3 },
      year: { type: 'integer', example: 2026 },
      run_date: { type: 'string', format: 'date', example: '2026-03-01' },
    },
  },
  PayrollTaxDeclarationRequest: {
    type: 'object',
    required: ['employee_id', 'financial_year'],
    properties: {
      employee_id: { type: 'integer', example: 1 },
      financial_year: { type: 'string', example: '2025-26' },
      section_80c: { type: 'number', example: 150000 },
      hra_exemption: { type: 'number', example: 0 },
      other_exemptions_json: { type: 'object' },
    },
  },
  TimeAttendanceShiftRequest: {
    type: 'object',
    required: ['code', 'name', 'start_time', 'end_time'],
    properties: {
      code: { type: 'string', example: 'GEN' },
      name: { type: 'string', example: 'General' },
      start_time: { type: 'string', example: '09:00:00' },
      end_time: { type: 'string', example: '18:00:00' },
      break_minutes: { type: 'integer', example: 60 },
      grace_in_minutes: { type: 'integer', example: 15 },
      grace_out_minutes: { type: 'integer', example: 15 },
      is_night_shift: { type: 'boolean', example: false },
      is_active: { type: 'boolean', example: true },
    },
  },
  TimeAttendancePunchRequest: {
    type: 'object',
    required: ['employee_id', 'date', 'type'],
    properties: {
      employee_id: { type: 'integer', example: 1 },
      date: { type: 'string', format: 'date', example: '2025-03-02' },
      type: { type: 'string', enum: ['in', 'out'], example: 'in' },
      source: { type: 'string', example: 'manual' },
      remarks: { type: 'string' },
    },
  },
  TimeAttendanceLeaveApplicationRequest: {
    type: 'object',
    required: ['employee_id', 'leave_type_id', 'from_date', 'to_date', 'total_days'],
    properties: {
      employee_id: { type: 'integer', example: 1 },
      leave_type_id: { type: 'integer', example: 1 },
      from_date: { type: 'string', format: 'date' },
      to_date: { type: 'string', format: 'date' },
      total_days: { type: 'number', example: 2 },
      reason: { type: 'string' },
    },
  },
  TimeAttendanceHolidayRequest: {
    type: 'object',
    required: ['date', 'name'],
    properties: {
      location_id: { type: 'integer', nullable: true, description: 'null = company-wide' },
      date: { type: 'string', format: 'date' },
      name: { type: 'string', example: 'Republic Day' },
      is_optional: { type: 'boolean', example: false },
    },
  },
});

Object.assign(options.definition.paths, {
  '/api/core-hr/locations': {
    post: {
      tags: ['Core HR'],
      summary: 'Create location',
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrLocationRequest' } } } },
      responses: { 201: { description: 'Location created' } },
    },
    get: {
      tags: ['Core HR'],
      summary: 'List locations',
      security: [{ bearerAuth: [] }],
      responses: { 200: { description: 'Locations listed' } },
    },
  },
  '/api/core-hr/locations/{id}': {
    patch: {
      tags: ['Core HR'],
      summary: 'Update location',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrLocationRequest' } } } },
      responses: { 200: { description: 'Location updated' } },
    },
  },
  '/api/core-hr/departments': {
    post: {
      tags: ['Core HR'],
      summary: 'Create department',
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrDepartmentRequest' } } } },
      responses: { 201: { description: 'Department created' } },
    },
    get: {
      tags: ['Core HR'],
      summary: 'List departments',
      security: [{ bearerAuth: [] }],
      responses: { 200: { description: 'Departments listed' } },
    },
  },
  '/api/core-hr/departments/{id}': {
    patch: {
      tags: ['Core HR'],
      summary: 'Update department',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrDepartmentRequest' } } } },
      responses: { 200: { description: 'Department updated' } },
    },
  },
  '/api/core-hr/designations': {
    post: {
      tags: ['Core HR'],
      summary: 'Create designation',
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrDesignationRequest' } } } },
      responses: { 201: { description: 'Designation created' } },
    },
    get: {
      tags: ['Core HR'],
      summary: 'List designations',
      security: [{ bearerAuth: [] }],
      responses: { 200: { description: 'Designations listed' } },
    },
  },
  '/api/core-hr/designations/{id}': {
    patch: {
      tags: ['Core HR'],
      summary: 'Update designation',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrDesignationRequest' } } } },
      responses: { 200: { description: 'Designation updated' } },
    },
  },
  '/api/core-hr/grades': {
    post: {
      tags: ['Core HR'],
      summary: 'Create grade',
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrGradeRequest' } } } },
      responses: { 201: { description: 'Grade created' } },
    },
    get: {
      tags: ['Core HR'],
      summary: 'List grades',
      security: [{ bearerAuth: [] }],
      responses: { 200: { description: 'Grades listed' } },
    },
  },
  '/api/core-hr/grades/{id}': {
    patch: {
      tags: ['Core HR'],
      summary: 'Update grade',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrGradeRequest' } } } },
      responses: { 200: { description: 'Grade updated' } },
    },
  },
  '/api/core-hr/cost-centers': {
    post: {
      tags: ['Core HR'],
      summary: 'Create cost center',
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrCostCenterRequest' } } } },
      responses: { 201: { description: 'Cost center created' } },
    },
    get: {
      tags: ['Core HR'],
      summary: 'List cost centers',
      security: [{ bearerAuth: [] }],
      responses: { 200: { description: 'Cost centers listed' } },
    },
  },
  '/api/core-hr/cost-centers/{id}': {
    patch: {
      tags: ['Core HR'],
      summary: 'Update cost center',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrCostCenterRequest' } } } },
      responses: { 200: { description: 'Cost center updated' } },
    },
  },
  '/api/core-hr/employees': {
    post: {
      tags: ['Core HR'],
      summary: 'Create employee',
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrEmployeeRequest' } } } },
      responses: { 201: { description: 'Employee created' } },
    },
    get: {
      tags: ['Core HR'],
      summary: 'List employees',
      security: [{ bearerAuth: [] }],
      responses: { 200: { description: 'Employees listed' } },
    },
  },
  '/api/core-hr/employees/{id}': {
    get: {
      tags: ['Core HR'],
      summary: 'Get employee details',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'Employee details returned' } },
    },
    patch: {
      tags: ['Core HR'],
      summary: 'Update employee',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrEmployeeRequest' } } } },
      responses: { 200: { description: 'Employee updated' } },
    },
  },
  '/api/core-hr/employees/{id}/status': {
    patch: {
      tags: ['Core HR'],
      summary: 'Update employee status',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrEmployeeStatusRequest' } } } },
      responses: { 200: { description: 'Employee status updated' } },
    },
  },
  '/api/core-hr/employees/{id}/job-history': {
    get: {
      tags: ['Core HR'],
      summary: 'List employee job history',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'Employee job history listed' } },
    },
    post: {
      tags: ['Core HR'],
      summary: 'Add employee job history',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrEmployeeJobHistoryRequest' } } } },
      responses: { 201: { description: 'Employee job history created' } },
    },
  },
  '/api/core-hr/employees/{id}/documents': {
    post: {
      tags: ['Core HR'],
      summary: 'Upload employee document metadata',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrEmployeeDocumentRequest' } } } },
      responses: { 201: { description: 'Employee document created' } },
    },
    get: {
      tags: ['Core HR'],
      summary: 'List employee documents',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'Employee documents listed' } },
    },
  },
  '/api/core-hr/employees/{id}/documents/{documentId}': {
    patch: {
      tags: ['Core HR'],
      summary: 'Update employee document',
      security: [{ bearerAuth: [] }],
      parameters: [
        { in: 'path', name: 'id', required: true, schema: { type: 'integer' } },
        { in: 'path', name: 'documentId', required: true, schema: { type: 'integer' } },
      ],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CoreHrEmployeeDocumentRequest' } } } },
      responses: { 200: { description: 'Employee document updated' } },
    },
    delete: {
      tags: ['Core HR'],
      summary: 'Delete employee document',
      security: [{ bearerAuth: [] }],
      parameters: [
        { in: 'path', name: 'id', required: true, schema: { type: 'integer' } },
        { in: 'path', name: 'documentId', required: true, schema: { type: 'integer' } },
      ],
      responses: { 200: { description: 'Employee document deleted' } },
    },
  },
  '/api/core-hr/documents/expiring': {
    get: {
      tags: ['Core HR'],
      summary: 'List expiring documents',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'query', name: 'days', required: false, schema: { type: 'integer', default: 30 } }],
      responses: { 200: { description: 'Expiring document list returned' } },
    },
  },
  '/api/payroll/pay-components': {
    post: {
      tags: ['Payroll'],
      summary: 'Create pay component',
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/PayrollPayComponentRequest' } } } },
      responses: { 201: { description: 'Pay component created' } },
    },
    get: {
      tags: ['Payroll'],
      summary: 'List pay components',
      security: [{ bearerAuth: [] }],
      responses: { 200: { description: 'Pay components list' } },
    },
  },
  '/api/payroll/pay-components/{id}': {
    patch: {
      tags: ['Payroll'],
      summary: 'Update pay component',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/PayrollPayComponentRequest' } } } },
      responses: { 200: { description: 'Pay component updated' } },
    },
  },
  '/api/payroll/employees/{employeeId}/salary-structure': {
    post: {
      tags: ['Payroll'],
      summary: 'Add employee salary structure',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'employeeId', required: true, schema: { type: 'integer' } }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/PayrollSalaryStructureRequest' } } } },
      responses: { 201: { description: 'Salary structure created' } },
    },
    get: {
      tags: ['Payroll'],
      summary: 'List employee salary structure',
      security: [{ bearerAuth: [] }],
      parameters: [
        { in: 'path', name: 'employeeId', required: true, schema: { type: 'integer' } },
        { in: 'query', name: 'as_of', required: false, schema: { type: 'string', format: 'date' } },
      ],
      responses: { 200: { description: 'Salary structure list' } },
    },
  },
  '/api/payroll/payroll-runs': {
    post: {
      tags: ['Payroll'],
      summary: 'Create payroll run (draft)',
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/PayrollRunRequest' } } } },
      responses: { 201: { description: 'Payroll run created' } },
    },
    get: {
      tags: ['Payroll'],
      summary: 'List payroll runs',
      security: [{ bearerAuth: [] }],
      responses: { 200: { description: 'Payroll runs list' } },
    },
  },
  '/api/payroll/payroll-runs/{id}': {
    get: {
      tags: ['Payroll'],
      summary: 'Get payroll run with payslips',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'Payroll run details' } },
    },
  },
  '/api/payroll/payroll-runs/{id}/calculate': {
    post: {
      tags: ['Payroll'],
      summary: 'Calculate payroll run',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'Payroll calculated' } },
    },
  },
  '/api/payroll/payroll-runs/{id}/finalize': {
    patch: {
      tags: ['Payroll'],
      summary: 'Finalize payroll run',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'Payroll finalized' } },
    },
  },
  '/api/payroll/payroll-runs/{id}/payslips': {
    get: {
      tags: ['Payroll'],
      summary: 'List payslips for run',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'Payslips list' } },
    },
  },
  '/api/payroll/payroll-runs/{id}/salary-register': {
    get: {
      tags: ['Payroll'],
      summary: 'Get salary register for run',
      security: [{ bearerAuth: [] }],
      parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }],
      responses: { 200: { description: 'Salary register' } },
    },
  },
  '/api/payroll/tax-declarations': {
    post: {
      tags: ['Payroll'],
      summary: 'Upsert tax declaration',
      security: [{ bearerAuth: [] }],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/PayrollTaxDeclarationRequest' } } } },
      responses: { 200: { description: 'Tax declaration saved' } },
    },
  },
  '/api/time-attendance/shifts': {
    post: { tags: ['Time & Attendance'], summary: 'Create shift', security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TimeAttendanceShiftRequest' } } } }, responses: { 201: { description: 'Shift created' } } },
    get: { tags: ['Time & Attendance'], summary: 'List shifts', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Shifts list' } } },
  },
  '/api/time-attendance/shifts/{id}': {
    get: { tags: ['Time & Attendance'], summary: 'Get shift by id', security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'Shift' } } },
    patch: { tags: ['Time & Attendance'], summary: 'Update shift', security: [{ bearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }], requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/TimeAttendanceShiftRequest' } } } }, responses: { 200: { description: 'Shift updated' } } },
  },
  '/api/time-attendance/attendance/punch': {
    post: { tags: ['Time & Attendance'], summary: 'Punch in/out', security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TimeAttendancePunchRequest' } } } }, responses: { 200: { description: 'Punch recorded' } } },
  },
  '/api/time-attendance/attendance': {
    get: { tags: ['Time & Attendance'], summary: 'List attendance', security: [{ bearerAuth: [] }], parameters: [{ in: 'query', name: 'employee_id', schema: { type: 'integer' } }, { in: 'query', name: 'from_date', schema: { type: 'string', format: 'date' } }, { in: 'query', name: 'to_date', schema: { type: 'string', format: 'date' } }], responses: { 200: { description: 'Attendance list' } } },
  },
  '/api/time-attendance/leave-applications': {
    post: { tags: ['Time & Attendance'], summary: 'Create leave application', security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TimeAttendanceLeaveApplicationRequest' } } } }, responses: { 201: { description: 'Leave application created' } } },
    get: { tags: ['Time & Attendance'], summary: 'List leave applications', security: [{ bearerAuth: [] }], responses: { 200: { description: 'Leave applications list' } } },
  },
  '/api/time-attendance/holidays': {
    post: { tags: ['Time & Attendance'], summary: 'Create holiday', security: [{ bearerAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TimeAttendanceHolidayRequest' } } } }, responses: { 201: { description: 'Holiday created' } } },
    get: { tags: ['Time & Attendance'], summary: 'List holidays', security: [{ bearerAuth: [] }], parameters: [{ in: 'query', name: 'year', schema: { type: 'integer' } }, { in: 'query', name: 'location_id', schema: { type: 'integer' } }], responses: { 200: { description: 'Holidays list' } } },
  },
});

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
