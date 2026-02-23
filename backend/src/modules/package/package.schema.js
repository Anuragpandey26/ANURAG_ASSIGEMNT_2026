import { z } from 'zod';

export const createPackageSchema = z.object({
    name: z.string().min(2, 'Package name is required'),
    description: z.string().optional(),
    basePrice: z.number().positive('Base price must be positive'),
    discount: z.number().min(0).max(100).default(0),
    testIds: z.array(z.string().uuid()).min(1, 'At least one test is required'),
});

export const updatePackageSchema = z.object({
    name: z.string().min(2).optional(),
    description: z.string().optional(),
    basePrice: z.number().positive().optional(),
    discount: z.number().min(0).max(100).optional(),
    testIds: z.array(z.string().uuid()).optional(),
});

export const discountSchema = z.object({
    discount: z.number().min(0, 'Discount cannot be negative').max(100, 'Discount cannot exceed 100%'),
});

export const packageIdSchema = z.object({
    id: z.string().uuid('Invalid package ID'),
});
