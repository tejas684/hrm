'use strict';

const CORE_HR_PERMISSIONS = [
  { name: 'VIEW_EMPLOYEE', description: 'Can view employee records' },
  { name: 'UPDATE_EMPLOYEE', description: 'Can update employee records' },
  { name: 'MANAGE_EMPLOYEE_STATUS', description: 'Can manage employee status changes' },
  { name: 'VIEW_ORG_STRUCTURE', description: 'Can view org structure masters' },
  { name: 'MANAGE_ORG_STRUCTURE', description: 'Can manage org structure masters' },
  { name: 'VIEW_EMPLOYEE_DOCUMENT', description: 'Can view employee documents' },
  { name: 'MANAGE_EMPLOYEE_DOCUMENT', description: 'Can manage employee documents' },
];

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      const now = new Date();
      await queryInterface.bulkInsert(
        'permissions',
        CORE_HR_PERMISSIONS.map((permission) => ({
          ...permission,
          created_at: now,
          updated_at: now,
        })),
        { transaction, ignoreDuplicates: true }
      );

      const [roles] = await queryInterface.sequelize.query(
        "SELECT id, name FROM roles WHERE name IN ('Super Admin', 'HR');",
        { transaction }
      );
      const [permissions] = await queryInterface.sequelize.query(
        `SELECT id, name FROM permissions WHERE name IN (${CORE_HR_PERMISSIONS.map(() => '?').join(', ')});`,
        {
          transaction,
          replacements: CORE_HR_PERMISSIONS.map((permission) => permission.name),
        }
      );

      const roleMap = roles.reduce((acc, role) => {
        acc[role.name] = role.id;
        return acc;
      }, {});
      const permissionMap = permissions.reduce((acc, permission) => {
        acc[permission.name] = permission.id;
        return acc;
      }, {});

      const rolePermissions = [];
      for (const permissionName of Object.keys(permissionMap)) {
        if (roleMap['Super Admin']) {
          rolePermissions.push({
            role_id: roleMap['Super Admin'],
            permission_id: permissionMap[permissionName],
          });
        }
        if (roleMap.HR) {
          rolePermissions.push({
            role_id: roleMap.HR,
            permission_id: permissionMap[permissionName],
          });
        }
      }

      if (rolePermissions.length > 0) {
        await queryInterface.bulkInsert('role_permissions', rolePermissions, {
          transaction,
          ignoreDuplicates: true,
        });
      }

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      const [permissions] = await queryInterface.sequelize.query(
        `SELECT id FROM permissions WHERE name IN (${CORE_HR_PERMISSIONS.map(() => '?').join(', ')});`,
        {
          transaction,
          replacements: CORE_HR_PERMISSIONS.map((permission) => permission.name),
        }
      );
      const permissionIds = permissions.map((permission) => permission.id);

      if (permissionIds.length > 0) {
        await queryInterface.bulkDelete(
          'role_permissions',
          {
            permission_id: permissionIds,
          },
          { transaction }
        );
        await queryInterface.bulkDelete(
          'permissions',
          {
            id: permissionIds,
          },
          { transaction }
        );
      }

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },
};
