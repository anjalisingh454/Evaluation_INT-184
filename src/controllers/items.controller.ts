import { Request, Response } from 'express';
import { itemsService } from '../services/items.service';
import { successResponse, errorResponse } from '../utils/response';
import logger from '../utils/logger';

export const getItems = async (req: Request, res: Response) => {
    try {
        const result = await itemsService.findAll(req.query);
        res.status(200).json(successResponse(result.items, result.pagination));
    } catch (error: any) {
        logger.error(`Get items error: ${error.message}`);
        res.status(500).json(errorResponse(error.message));
    }
};

export const getItemById = async (req: Request, res: Response) => {
    try {
        const result = await itemsService.findOne(req.params.id);
        res.status(200).json(successResponse(result));
    } catch (error: any) {
        const status = error.status || 500;
        res.status(status).json(errorResponse(error.message));
    }
};

export const createItem = async (req: Request, res: Response) => {
    try {
        const result = await itemsService.create(req.body);
        res.status(201).json(successResponse(result));
    } catch (error: any) {
        logger.error(`Create item error: ${error.message}`);
        const status = error.status || 500;
        res.status(status).json(errorResponse(error.message));
    }
};

export const updateItem = async (req: Request, res: Response) => {
    try {
        const result = await itemsService.update(req.params.id, req.body);
        res.status(200).json(successResponse(result));
    } catch (error: any) {
        const status = error.status || 500;
        res.status(status).json(errorResponse(error.message));
    }
};

export const deleteItem = async (req: Request, res: Response) => {
    try {
        const result = await itemsService.delete(req.params.id);
        res.status(200).json(successResponse(result));
    } catch (error: any) {
        const status = error.status || 500;
        res.status(status).json(errorResponse(error.message));
    }
};

export const getTrending = async (_req: Request, res: Response) => {
    try {
        const result = await itemsService.getTrending();
        res.status(200).json(successResponse(result));
    } catch (error: any) {
        res.status(500).json(errorResponse(error.message));
    }
};

export const getFeatured = async (_req: Request, res: Response) => {
    try {
        const result = await itemsService.getFeatured();
        res.status(200).json(successResponse(result));
    } catch (error: any) {
        res.status(500).json(errorResponse(error.message));
    }
};
