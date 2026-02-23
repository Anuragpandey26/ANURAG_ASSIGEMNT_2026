import { authService } from './auth.service.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { successResponse, createdResponse } from '../../shared/utils/response.js';

export class AuthController {
    // POST /api/auth/login
    login = asyncHandler(async (req, res) => {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        return successResponse(res, result, 'Login successful');
    });

    // POST /api/auth/refresh
    refresh = asyncHandler(async (req, res) => {
        const { refreshToken } = req.body;
        const tokens = await authService.refresh(refreshToken);
        return successResponse(res, tokens, 'Tokens refreshed');
    });

    // POST /api/auth/logout (requires authenticate)
    logout = asyncHandler(async (req, res) => {
        await authService.logout(req.user.id);
        return successResponse(res, null, 'Logged out successfully');
    });

    // POST /api/auth/users (Admin only)
    createUser = asyncHandler(async (req, res) => {
        const user = await authService.createUser(req.body);
        return createdResponse(res, user, 'User created successfully');
    });

    // GET /api/auth/users (Admin only)
    getUsers = asyncHandler(async (req, res) => {
        const users = await authService.getUsers();
        return successResponse(res, users, 'Users fetched');
    });

    // GET /api/auth/me
    getProfile = asyncHandler(async (req, res) => {
        const user = await authService.getProfile(req.user.id);
        return successResponse(res, user, 'Profile fetched');
    });
}

export const authController = new AuthController();
