import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { successResponse, errorResponse } from '../utils/response';
import logger from '../utils/logger';

export const register = async (req: Request, res: Response) => {
    try {
        const result = await authService.register(req.body);
        res.status(201).json(successResponse(result));
    } catch (error: any) {
        logger.error(`Registration error: ${error.message}`);
        const status = error.status || 500;
        res.status(status).json(errorResponse(error.message));
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const result = await authService.login(req.body);
        res.status(200).json(successResponse(result));
    } catch (error: any) {
        logger.error(`Login error: ${error.message}`);
        const status = error.status || 500;
        res.status(status).json(errorResponse(error.message));
    }
};

export const refresh = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            res.status(400).json(errorResponse('Refresh token required'));
            return;
        }
        const result = await authService.refreshToken(refreshToken);
        res.status(200).json(successResponse(result));
    } catch (error: any) {
        const status = error.status || 500;
        res.status(status).json(errorResponse(error.message));
    }
};

export const getMe = async (req: Request, res: Response) => {
    try {
        // req.user is populated by authMiddleware
        res.status(200).json(successResponse(req.user));
    } catch (error: any) {
        res.status(500).json(errorResponse(error.message));
    }
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const updateMe = async (_req: Request, res: Response) => {
    // TODO: Implement user update logic
    res.status(501).json(errorResponse('Not implemented'));
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const logout = async (_req: Request, res: Response) => {
    // Stateless JWT doesn't require server-side logout unless using a blacklist
    // For now, just return success
    res.status(200).json(successResponse({ message: 'Logged out successfully' }));
};
