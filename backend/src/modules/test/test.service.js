import prisma from '../../config/prisma.js';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError.js';

export class TestService {
    async create(data) {
        const existing = await prisma.test.findUnique({ where: { name: data.name } });
        if (existing) throw new ConflictError('Test with this name already exists');
        return prisma.test.create({ data });
    }

    async findAll(search = '') {
        return prisma.test.findMany({
            where: {
                isActive: true,
                ...(search && { name: { contains: search, mode: 'insensitive' } }),
            },
            orderBy: { name: 'asc' },
        });
    }

    async findById(id) {
        const test = await prisma.test.findUnique({ where: { id } });
        if (!test || !test.isActive) throw new NotFoundError('Test not found');
        return test;
    }

    async update(id, data) {
        await this.findById(id);
        return prisma.test.update({ where: { id }, data });
    }

    async remove(id) {
        await this.findById(id);
        return prisma.test.update({ where: { id }, data: { isActive: false } });
    }
}

export const testService = new TestService();
