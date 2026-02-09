import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { UserRole } from '../models/User';

// Extend Express Request type to include user
declare global {
    namespace Express {
        interface Request {
            user?: any;
        }
    }
}

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                error: { message: 'Authentication token required' }
            });
            return;
        }

        const token = authHeader.split(' ')[1];
        const user = await authService.validateToken(token);

        if (!user) {
            res.status(401).json({
                success: false,
                error: { message: 'Invalid or expired token' }
            });
            return;
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            error: { message: 'Authentication failed' }
        });
        return;
    }
};

export const requireRole = (roles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: { message: 'Authentication required' }
            });
            return;
        }

        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                error: { message: 'Insufficient permissions' }
            });
            return;
        }

        next();
    };
};
