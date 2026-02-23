import prisma from '../../config/prisma.js';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError.js';

export class PackageService {
    // Computed final price = basePrice * (1 - discount/100)
    #getFinalPrice(basePrice, discount) {
        return parseFloat((basePrice * (1 - discount / 100)).toFixed(2));
    }

    async create({ testIds, ...data }) {
        const existing = await prisma.package.findUnique({ where: { name: data.name } });
        if (existing) throw new ConflictError('Package with this name already exists');

        return prisma.package.create({
            data: {
                ...data,
                packageTests: {
                    create: testIds.map((testId) => ({ testId })),
                },
            },
            include: { packageTests: { include: { test: true } } },
        });
    }

    async findAll(search = '') {
        const packages = await prisma.package.findMany({
            where: {
                isActive: true,
                ...(search && { name: { contains: search, mode: 'insensitive' } }),
            },
            include: { packageTests: { include: { test: true } } },
            orderBy: { createdAt: 'desc' },
        });

        return packages.map((pkg) => ({
            ...pkg,
            finalPrice: this.#getFinalPrice(pkg.basePrice, pkg.discount),
        }));
    }

    async findById(id) {
        const pkg = await prisma.package.findUnique({
            where: { id },
            include: { packageTests: { include: { test: true } } },
        });
        if (!pkg || !pkg.isActive) throw new NotFoundError('Package not found');
        return { ...pkg, finalPrice: this.#getFinalPrice(pkg.basePrice, pkg.discount) };
    }

    async update(id, { testIds, ...data }) {
        await this.findById(id);

        return prisma.$transaction(async (tx) => {
            // Update test links if provided
            if (testIds) {
                await tx.packageTest.deleteMany({ where: { packageId: id } });
                await tx.packageTest.createMany({
                    data: testIds.map((testId) => ({ packageId: id, testId })),
                });
            }
            return tx.package.update({
                where: { id },
                data,
                include: { packageTests: { include: { test: true } } },
            });
        });
    }

    async applyDiscount(id, discount) {
        await this.findById(id);
        const updated = await prisma.package.update({
            where: { id },
            data: { discount },
        });
        return { ...updated, finalPrice: this.#getFinalPrice(updated.basePrice, updated.discount) };
    }

    async remove(id) {
        await this.findById(id);
        return prisma.package.update({ where: { id }, data: { isActive: false } });
    }
}

export const packageService = new PackageService();
