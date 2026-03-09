'use strict';

const TA_PERMISSIONS = [
  { name: 'VIEW_ATTENDANCE', description: 'Can view shifts, roster, attendance, leave, OT, holidays' },
  { name: 'MANAGE_SHIFTS', description: 'Can manage shifts, roster, late/early rules' },
  { name: 'MANAGE_OT_RULES', description: 'Can manage OT rules' },
  { name: 'APPROVE_OT', description: 'Can approve or reject OT requests' },
  { name: 'MANAGE_LEAVE_TYPES', description: 'Can manage leave types and leave balances' },
  { name: 'APPROVE_LEAVE', description: 'Can approve or reject leave applications' },
  { name: 'MANAGE_HOLIDAYS', description: 'Can manage holidays' },
];

module.exports = {
  async up(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      const now = new Date();
      await queryInterface.bulkInsert(
        'permissions',
        TA_PERMISSIONS.map((p) => ({ ...p, created_at: now, updated_at: now })),
        { transaction, ignoreDuplicates: true }
      );
      const [roles] = await queryInterface.sequelize.query(
        "SELECT id, name FROM roles WHERE name IN ('Super Admin', 'HR');",
        { transaction }
      );
      const [perms] = await queryInterface.sequelize.query(
        `SELECT id, name FROM permissions WHERE name IN (${TA_PERMISSIONS.map(() => '?').join(',')});`,
        { transaction, replacements: TA_PERMISSIONS.map((p) => p.name) }
      );
      const roleMap = roles.reduce((a, r) => ({ ...a, [r.name]: r.id }), {});
      const permMap = perms.reduce((a, p) => ({ ...a, [p.name]: p.id }), {});
      const rows = [];
      for (const name of Object.keys(permMap)) {
        if (roleMap['Super Admin']) rows.push({ role_id: roleMap['Super Admin'], permission_id: permMap[name] });
        if (roleMap.HR) rows.push({ role_id: roleMap.HR, permission_id: permMap[name] });
      }
      if (rows.length) await queryInterface.bulkInsert('role_permissions', rows, { transaction, ignoreDuplicates: true });
      await transaction.commit();
    } catch (e) {
      await transaction.rollback();
      throw e;
    }
  },

  async down(queryInterface) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      const [perms] = await queryInterface.sequelize.query(
        `SELECT id FROM permissions WHERE name IN (${TA_PERMISSIONS.map(() => '?').join(',')});`,
        { transaction, replacements: TA_PERMISSIONS.map((p) => p.name) }
      );
      const ids = perms.map((p) => p.id);
      if (ids.length) {
        await queryInterface.bulkDelete('role_permissions', { permission_id: ids }, { transaction });
        await queryInterface.bulkDelete('permissions', { id: ids }, { transaction });
      }
      await transaction.commit();
    } catch (e) {
      await transaction.rollback();
      throw e;
    }
  },
};
