import { Request, Response, NextFunction } from 'express';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { errorResponse } from '../utils/response';

export const validationMiddleware = (dtoClass: any, skipMissingProperties = false) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        const dtoObj = plainToInstance(dtoClass, req.body);
        const errors = await validate(dtoObj, { skipMissingProperties });

        if (errors.length > 0) {
            const errorMessages = errors.map((error: any) => {
                return Object.values(error.constraints).join(', ');
            }).join('; ');

            res.status(400).json(errorResponse('Validation failed', 'VALIDATION_ERROR', errorMessages));
            return;
        }

        // Replace body with validated object (optional, but good practice to strip unknown properties if whitelist is on)
        // req.body = dtoObj;
        next();
    };
};
