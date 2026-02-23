import prisma from '../../config/prisma.js';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError.js';

// DoctorService — all doctor business logic (SRP)
export class DoctorService {
    async create(data) {
        if (data.email) {
            const existing = await prisma.doctor.findUnique({ where: { email: data.email } });
            if (existing) throw new ConflictError('Doctor with this email already exists');
        }
        return prisma.doctor.create({ data });
    }

    async findAll(search = '') {
        return prisma.doctor.findMany({
            where: {
                isActive: true,
                ...(search && {
                    OR: [
                        { name: { contains: search, mode: 'insensitive' } },
                        { specialization: { contains: search, mode: 'insensitive' } },
                    ],
                }),
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findById(id) {
        const doctor = await prisma.doctor.findUnique({ where: { id } });
        if (!doctor || !doctor.isActive) throw new NotFoundError('Doctor not found');
        return doctor;
    }

    async update(id, data) {
        await this.findById(id); // ensure exists
        return prisma.doctor.update({ where: { id }, data });
    }

    async remove(id) {
        await this.findById(id);
        // Soft delete
        return prisma.doctor.update({ where: { id }, data: { isActive: false } });
    }
}

export const doctorService = new DoctorService();
