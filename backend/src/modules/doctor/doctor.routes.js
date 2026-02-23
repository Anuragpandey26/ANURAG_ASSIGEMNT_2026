import { Router } from 'express';
import { doctorController } from './doctor.controller.js';
import { authenticate, authorize } from '../../shared/middleware/auth.js';
import { validate } from '../../shared/middleware/validate.js';
import { createDoctorSchema, updateDoctorSchema, doctorIdSchema } from './doctor.schema.js';

const router = Router();

// Both roles can view doctors
router.get('/', authenticate, doctorController.getAll);
router.get('/:id', authenticate, validate(doctorIdSchema, 'params'), doctorController.getById);

// Admin only for mutations
router.post('/', authenticate, authorize('ADMIN'), validate(createDoctorSchema), doctorController.create);
router.put('/:id', authenticate, authorize('ADMIN'), validate(doctorIdSchema, 'params'), validate(updateDoctorSchema), doctorController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), validate(doctorIdSchema, 'params'), doctorController.remove);

export default router;
