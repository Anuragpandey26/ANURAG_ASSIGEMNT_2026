import bcrypt from 'bcryptjs';
import prisma from '../../config/prisma.js';
import { generateTokens, verifyRefreshToken } from '../../shared/utils/jwt.js';
import {
    UnauthorizedError,
    NotFoundError,
    ConflictError,
} from '../../shared/errors/AppError.js';

// AuthService — handles all auth business logic (SRP)
export class AuthService {
    // Login: validate credentials, return access + refresh tokens
    async login(email, password) {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.isActive) {
            throw new UnauthorizedError('Invalid credentials');
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            throw new UnauthorizedError('Invalid credentials');
        }

        const payload = { id: user.id, email: user.email, role: user.role };
        const { accessToken, refreshToken } = generateTokens(payload);

        // Persist hashed refresh token in DB
        const hashedRefresh = await bcrypt.hash(refreshToken, 10);
        await prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: hashedRefresh },
        });

        return {
            accessToken,
            refreshToken,
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
        };
    }

    // Refresh: verify refresh token, issue new pair
    async refresh(incomingRefreshToken) {
        let decoded;
        try {
            decoded = verifyRefreshToken(incomingRefreshToken);
        } catch {
            throw new UnauthorizedError('Invalid or expired refresh token');
        }

        const user = await prisma.user.findUnique({ where: { id: decoded.id } });
        if (!user || !user.refreshToken) {
            throw new UnauthorizedError('Refresh token not found');
        }

        const isValid = await bcrypt.compare(incomingRefreshToken, user.refreshToken);
        if (!isValid) {
            throw new UnauthorizedError('Refresh token mismatch');
        }

        const payload = { id: user.id, email: user.email, role: user.role };
        const { accessToken, refreshToken } = generateTokens(payload);

        const hashedRefresh = await bcrypt.hash(refreshToken, 10);
        await prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: hashedRefresh },
        });

        return { accessToken, refreshToken };
    }

    // Logout: clear stored refresh token
    async logout(userId) {
        await prisma.user.update({
            where: { id: userId },
            data: { refreshToken: null },
        });
    }

    // Create user — Admin only
    async createUser(data) {
        const existing = await prisma.user.findUnique({ where: { email: data.email } });
        if (existing) throw new ConflictError('User with this email already exists');

        const hashed = await bcrypt.hash(data.password, 12);
        const user = await prisma.user.create({
            data: { ...data, password: hashed },
            select: { id: true, name: true, email: true, role: true, createdAt: true },
        });
        return user;
    }

    // Get all users — Admin only
    async getUsers() {
        return prisma.user.findMany({
            select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
        });
    }

    // Get current user profile
    async getProfile(userId) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, name: true, email: true, role: true, createdAt: true },
        });
        if (!user) throw new NotFoundError('User not found');
        return user;
    }
}

export const authService = new AuthService();
