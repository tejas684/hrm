'use strict';

const ROLES = [
  { name: 'Super Admin', description: 'Full system access' },
  { name: 'HR', description: 'Human resources operations access' },
  { name: 'Manager', description: 'Team and approval operations access' },
  { name: 'Employee', description: 'Self-service access' },
];

const PERMISSIONS = [
  { name: 'CREATE_EMPLOYEE', description: 'Can create employee records' },
  { name: 'VIEW_EMPLOYEE', description: 'Can view employee records' },
  { name: 'UPDATE_EMPLOYEE', description: 'Can update employee records' },
  { name: 'MANAGE_EMPLOYEE_STATUS', description: 'Can manage employee status changes' },
  { name: 'VIEW_ORG_STRUCTURE', description: 'Can view org structure masters' },
  { name: 'MANAGE_ORG_STRUCTURE', description: 'Can manage org structure masters' },
  { name: 'VIEW_EMPLOYEE_DOCUMENT', description: 'Can view employee documents' },
  { name: 'MANAGE_EMPLOYEE_DOCUMENT', description: 'Can manage employee documents' },
  { name: 'RUN_PAYROLL', description: 'Can run payroll processes' },
  { name: 'APPROVE_LEAVE', description: 'Can approve leave requests' },
  { name: 'ASSIGN_ROLE', description: 'Can assign roles to users' },
  { name: 'VIEW_USERS', description: 'Can view user list' },
];

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      const now = new Date();
      await queryInterface.bulkInsert(
        'roles',
        ROLES.map((r) => ({
          ...r,
          created_at: now,
          updated_at: now,
        })),
        { transaction, ignoreDuplicates: true }
      );

      await queryInterface.bulkInsert(
        'permissions',
        PERMISSIONS.map((p) => ({
          ...p,
          created_at: now,
          updated_at: now,
        })),
        { transaction, ignoreDuplicates: true }
      );

      const [roles] = await queryInterface.sequelize.query('SELECT id, name FROM roles;', { transaction });
      const [permissions] = await queryInterface.sequelize.query('SELECT id, name FROM permissions;', { transaction });

      const roleMap = roles.reduce((acc, role) => {
        acc[role.name] = role.id;
        return acc;
      }, {});

      const permissionMap = permissions.reduce((acc, permission) => {
        acc[permission.name] = permission.id;
        return acc;
      }, {});

      const rolePermissions = [
        ...Object.keys(permissionMap).map((permissionName) => ({
          role_id: roleMap['Super Admin'],
          permission_id: permissionMap[permissionName],
        })),
        { role_id: roleMap.HR, permission_id: permissionMap.CREATE_EMPLOYEE },
        { role_id: roleMap.HR, permission_id: permissionMap.VIEW_EMPLOYEE },
        { role_id: roleMap.HR, permission_id: permissionMap.UPDATE_EMPLOYEE },
        { role_id: roleMap.HR, permission_id: permissionMap.MANAGE_EMPLOYEE_STATUS },
        { role_id: roleMap.HR, permission_id: permissionMap.VIEW_ORG_STRUCTURE },
        { role_id: roleMap.HR, permission_id: permissionMap.MANAGE_ORG_STRUCTURE },
        { role_id: roleMap.HR, permission_id: permissionMap.VIEW_EMPLOYEE_DOCUMENT },
        { role_id: roleMap.HR, permission_id: permissionMap.MANAGE_EMPLOYEE_DOCUMENT },
        { role_id: roleMap.HR, permission_id: permissionMap.RUN_PAYROLL },
        { role_id: roleMap.HR, permission_id: permissionMap.VIEW_USERS },
        { role_id: roleMap.Manager, permission_id: permissionMap.APPROVE_LEAVE },
      ];

      await queryInterface.bulkInsert('role_permissions', rolePermissions, { transaction, ignoreDuplicates: true });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.bulkDelete('role_permissions', null, { transaction });
      await queryInterface.bulkDelete('permissions', null, { transaction });
      await queryInterface.bulkDelete('roles', null, { transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },
};
