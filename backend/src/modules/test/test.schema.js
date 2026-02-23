import { z } from 'zod';

const testBaseSchema = z.object({
    name: z.string().min(2, 'Test name is required'),
    unit: z.string().min(1, 'Unit is required'),
    normalRangeMin: z.number({ required_error: 'Normal range min is required' }),
    normalRangeMax: z.number({ required_error: 'Normal range max is required' }),
    price: z.number().positive('Price must be positive'),
    description: z.string().optional(),
});

export const createTestSchema = testBaseSchema.refine((data) => data.normalRangeMax > data.normalRangeMin, {
    message: 'Max range must be greater than min range',
    path: ['normalRangeMax'],
});

export const updateTestSchema = testBaseSchema.partial();

export const testIdSchema = z.object({
    id: z.string().uuid('Invalid test ID'),
});
