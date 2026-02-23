import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';

import { config } from './config/index.js';
import { logger } from './config/logger.js';
import { errorHandler } from './shared/middleware/errorHandler.js';
import { NotFoundError } from './shared/errors/AppError.js';

// Module routes
import authRoutes from './modules/auth/auth.routes.js';
import doctorRoutes from './modules/doctor/doctor.routes.js';
import testRoutes from './modules/test/test.routes.js';
import packageRoutes from './modules/package/package.routes.js';
import reportRoutes from './modules/report/report.routes.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    message: 'Too many requests'
}));

// Body parsing 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

//  Request logging 
app.use((req, _res, next) => {
    logger.info(`${req.method} ${req.originalUrl}`);
    next();
});

//  Health check
app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'PathLab API is running', timestamp: new Date().toISOString() });
});

// Module routes 
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/packages', packageRoutes);
app.use('/api/reports', reportRoutes);

// 404 handler 
app.use((_req, _res, next) => {
    next(new NotFoundError('Route not found'));
});

// Global error handler
app.use(errorHandler);

export default app;
