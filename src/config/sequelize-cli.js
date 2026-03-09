'use strict';

require('dotenv').config();

const common = {
  dialect: 'mysql',
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'hrm_db',
  timezone: process.env.DB_TIMEZONE || '+00:00',
};

module.exports = {
  development: {
    ...common,
    logging: false,
  },
  test: {
    ...common,
    database: process.env.DB_TEST_NAME || 'hrm_db_test',
    logging: false,
  },
  production: {
    ...common,
    logging: false,
  },
};
