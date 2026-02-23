import { z } from 'zod';

export const registerPatientSchema = z.object({
    name: z.string().min(2, 'Patient name is required'),
    age: z.number().int().positive('Age must be a positive integer'),
    gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
    phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits'),
    email: z.string().email('Invalid email').optional().or(z.literal('')),
    address: z.string().optional(),
});

export const createReportSchema = z.object({
    patientId: z.string().uuid('Invalid patient ID'),
    doctorId: z.string().uuid('Invalid doctor ID'),
    packageId: z.string().uuid('Invalid package ID').optional(),
    testIds: z.array(z.string().uuid()).optional(),
    notes: z.string().optional(),
    results: z.array(
        z.object({
            testId: z.string().uuid('Invalid test ID'),
            result: z.number().optional(),
        })
    ).optional(),
}).refine((data) => data.packageId || (data.testIds && data.testIds.length > 0), {
    message: 'Either a package or at least one test must be selected',
});

export const enterResultsSchema = z.object({
    results: z.array(
        z.object({
            testId: z.string().uuid('Invalid test ID'),
            result: z.number({ required_error: 'Result value is required' }),
        })
    ).min(1, 'At least one result is required'),
});

export const updateReportSchema = z.object({
    doctorId: z.string().uuid('Invalid doctor ID').optional(),
    packageId: z.string().uuid('Invalid package ID').optional(),
    testIds: z.array(z.string().uuid()).optional(),
    notes: z.string().optional(),
    results: z.array(
        z.object({
            testId: z.string().uuid('Invalid test ID'),
            result: z.number().optional(),
        })
    ).optional(),
});

export const emailReportSchema = z.object({
    email: z.string().email('Invalid email address'),
});

export const reportIdSchema = z.object({
    id: z.string().uuid('Invalid report ID'),
});

export const patientIdSchema = z.object({
    id: z.string().uuid('Invalid patient ID'),
});
