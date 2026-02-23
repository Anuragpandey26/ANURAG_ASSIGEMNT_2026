import { Router } from 'express';
import { authController } from './auth.controller.js';
import { authenticate, authorize } from '../../shared/middleware/auth.js';
import { validate } from '../../shared/middleware/validate.js';
import { loginSchema, refreshSchema, createUserSchema } from './auth.schema.js';

const router = Router();

// Public routes
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh', validate(refreshSchema), authController.refresh);

// Protected routes
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getProfile);

// Admin-only routes
router.post('/users', authenticate, authorize('ADMIN'), validate(createUserSchema), authController.createUser);
router.get('/users', authenticate, authorize('ADMIN'), authController.getUsers);

export default router;
