'use strict';

require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');
const { sequelize } = require('./modules/auth/models');

const PORT = Number(process.env.PORT) || 4000;
const shouldSyncSchema =
  process.env.DB_SYNC === 'true' || (process.env.NODE_ENV === 'development' && process.env.DB_SYNC !== 'false');

const bootstrap = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured in environment.');
    }

    await connectDB();
    if (shouldSyncSchema) {
      await sequelize.sync();
    }

    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Server running on http://localhost:${PORT}`);    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

bootstrap();
