import { z } from 'zod';

export const createDoctorSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    specialization: z.string().min(2, 'Specialization is required'),
    phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits'),
    email: z.string().email('Invalid email').optional().or(z.literal('')),
    address: z.string().optional(),
});

export const updateDoctorSchema = createDoctorSchema.partial();

export const doctorIdSchema = z.object({
    id: z.string().uuid('Invalid doctor ID'),
});
