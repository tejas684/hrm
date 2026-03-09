'use strict';

const express = require('express');
require('dotenv').config();
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');

const authRoutes = require('./modules/auth/routes/auth.routes');
const coreHrRoutes = require('./modules/core-hr/routes/core-hr.routes');
const payrollRoutes = require('./modules/payroll/routes/payroll.routes');
const timeAttendanceRoutes = require('./modules/time-attendance/routes/time-attendance.routes');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');
const AppError = require('./utils/app-error');
const swaggerSpec = require('./config/swagger');

const app = express();

const corsOrigin = process.env.APP_PUBLIC_URL || 'http://localhost:5173';
const isDev = process.env.NODE_ENV !== 'production';
const corsOptions = {
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (origin === corsOrigin) return cb(null, origin);
    if (isDev && /^https?:\/\/localhost(:\d+)?$/.test(origin)) return cb(null, origin);
    return cb(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Bootstrap-Secret'],
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'HRM auth service is healthy.',
  });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authRoutes);
app.use('/api/core-hr', coreHrRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/time-attendance', timeAttendanceRoutes);

app.use((err, req, res, next) => {
  try {
    if (!err) {
      return next();
    }
    return next(err);
  } catch (error) {
    return next(new AppError('Unhandled middleware error.', 500));
  }
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
