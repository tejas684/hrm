'use strict';

const DEFAULT_LEAVE_TYPES = [
  { code: 'CL', name: 'Casual Leave', is_paid: true, max_days_per_year: 12, carry_forward_days: 0, encashable: false },
  { code: 'SL', name: 'Sick Leave', is_paid: true, max_days_per_year: 12, carry_forward_days: 0, encashable: false },
  { code: 'EL', name: 'Earned Leave', is_paid: true, max_days_per_year: 15, carry_forward_days: 30, encashable: true },
];

module.exports = {
  async up(queryInterface) {
    const [existing] = await queryInterface.sequelize.query(
      "SELECT 1 FROM leave_types WHERE code = 'CL' LIMIT 1"
    );
    if (existing && existing.length > 0) return;
    const now = new Date();
    await queryInterface.bulkInsert(
      'leave_types',
      DEFAULT_LEAVE_TYPES.map((lt) => ({
        ...lt,
        is_active: true,
        created_at: now,
        updated_at: now,
      })),
      {}
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete(
      'leave_types',
      { code: DEFAULT_LEAVE_TYPES.map((lt) => lt.code) },
      {}
    );
  },
};
