import { AppError } from '../errors/AppError.js';
import { logger } from '../../config/logger.js';

// Global error handler middleware (SOLID: Single Responsibility)
export const errorHandler = (err, req, res, next) => {
    let { statusCode = 500, message, errors = [] } = err;

    // Log details
    logger.error(`${req.method} ${req.originalUrl} — ${message}`);
    if (statusCode === 500) logger.error(err.stack);

    // Handle Prisma known errors
    if (err.code === 'P2002') {
        statusCode = 409;
        message = `Duplicate value: ${err.meta?.target?.join(', ')} already exists`;
    }
    if (err.code === 'P2025') {
        statusCode = 404;
        message = 'Record not found';
    }

    // Handle Zod errors
    if (err.name === 'ZodError') {
        statusCode = 400;
        message = 'Validation failed';
        errors = err.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
        }));
    }

    // Production: mask internal server errors
    if (statusCode === 500 && process.env.NODE_ENV === 'production') {
        message = 'Internal server error';
    }

    return res.status(statusCode).json({
        success: false,
        message,
        errors,
    });
};
