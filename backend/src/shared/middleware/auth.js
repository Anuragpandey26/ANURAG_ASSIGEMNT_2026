import jwt from 'jsonwebtoken';
import { config } from '../../config/index.js';
import { UnauthorizedError, ForbiddenError } from '../errors/AppError.js';
import prisma from '../../config/prisma.js';

// Verifies the access token from Authorization header
export const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next(new UnauthorizedError('No token provided'));
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, config.jwt.accessSecret);

        // Attach user info to request
        req.user = { id: decoded.id, email: decoded.email, role: decoded.role };
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return next(new UnauthorizedError('Access token expired'));
        }
        return next(new UnauthorizedError('Invalid token'));
    }
};

// Role-based access control middleware factory
export const authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
        return next(new ForbiddenError('Insufficient permissions'));
    }
    next();
};
