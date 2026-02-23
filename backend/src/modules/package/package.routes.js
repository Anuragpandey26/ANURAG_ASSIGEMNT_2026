import { Router } from 'express';
import { packageController } from './package.controller.js';
import { authenticate, authorize } from '../../shared/middleware/auth.js';
import { validate } from '../../shared/middleware/validate.js';
import {
    createPackageSchema,
    updatePackageSchema,
    discountSchema,
    packageIdSchema,
} from './package.schema.js';

const router = Router();

router.get('/', authenticate, packageController.getAll);
router.get('/:id', authenticate, validate(packageIdSchema, 'params'), packageController.getById);

router.post('/', authenticate, authorize('ADMIN'), validate(createPackageSchema), packageController.create);
router.put('/:id', authenticate, authorize('ADMIN'), validate(packageIdSchema, 'params'), validate(updatePackageSchema), packageController.update);
router.patch('/:id/discount', authenticate, authorize('ADMIN'), validate(packageIdSchema, 'params'), validate(discountSchema), packageController.applyDiscount);
router.delete('/:id', authenticate, authorize('ADMIN'), validate(packageIdSchema, 'params'), packageController.remove);

export default router;
