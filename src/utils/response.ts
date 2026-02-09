/**
 * Response Utility
 * Standard API response formatting
 */

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: {
        message: string;
        code?: string;
        details?: any;
    };
    pagination?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export const successResponse = <T>(data: T, pagination?: any): ApiResponse<T> => ({
    success: true,
    data,
    ...(pagination && { pagination }),
});

export const errorResponse = (message: string, code?: string, details?: any): ApiResponse => ({
    success: false,
    error: {
        message,
        ...(code && { code }),
        ...(details && { details }),
    },
});
