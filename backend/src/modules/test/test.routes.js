import { Router } from 'express';
import { testController } from './test.controller.js';
import { authenticate, authorize } from '../../shared/middleware/auth.js';
import { validate } from '../../shared/middleware/validate.js';
import { createTestSchema, updateTestSchema, testIdSchema } from './test.schema.js';

const router = Router();

router.get('/', authenticate, testController.getAll);
router.get('/:id', authenticate, validate(testIdSchema, 'params'), testController.getById);
router.post('/', authenticate, authorize('ADMIN'), validate(createTestSchema), testController.create);
router.put('/:id', authenticate, authorize('ADMIN'), validate(testIdSchema, 'params'), validate(updateTestSchema), testController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), validate(testIdSchema, 'params'), testController.remove);

export default router;
