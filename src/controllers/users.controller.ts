import { Request, Response } from 'express';
import { AppDataSource } from '../config/database';
import { User } from '../models/User';
import { SavedItem } from '../models/SavedItem';
import { Alert } from '../models/Alert';
import { successResponse, errorResponse } from '../utils/response';

export const getBalance = async (req: Request, res: Response) => {
    try {
        const user = await AppDataSource.getRepository(User).findOne({ where: { id: req.user.id } });
        res.status(200).json(successResponse({ balance: user?.balance }));
    } catch (error: any) {
        res.status(500).json(errorResponse(error.message));
    }
};

export const getStats = async (req: Request, res: Response) => {
    try {
        // Calculate stats: total bids, active bids, won auctions, spending
        // For MVP, just return basic count
        res.status(200).json(successResponse({
            user: req.user,
            message: 'Stats calculation placeholder'
        }));
    } catch (error: any) {
        res.status(500).json(errorResponse(error.message));
    }
};

export const getWatchlist = async (req: Request, res: Response) => {
    try {
        const savedItems = await AppDataSource.getRepository(SavedItem).find({
            where: { userId: req.user.id },
            relations: ['item', 'item.auctionHouse']
        });
        res.status(200).json(successResponse(savedItems));
    } catch (error: any) {
        res.status(500).json(errorResponse(error.message));
    }
};

export const addToWatchlist = async (req: Request, res: Response) => {
    try {
        const { itemId } = req.body;
        const savedItem = AppDataSource.getRepository(SavedItem).create({
            userId: req.user.id,
            itemId
        });
        await AppDataSource.getRepository(SavedItem).save(savedItem);
        res.status(201).json(successResponse(savedItem));
    } catch (error: any) {
        res.status(500).json(errorResponse(error.message));
    }
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const removeFromWatchlist = async (req: Request, res: Response) => {
    try {
        const { id } = req.params; // SavedItem ID or Item ID? Usually Item ID for easier toggle
        // Assuming params.id IS the item ID for "remove from watchlist" context often used.
        // But cleaner to use SavedItem ID. Let's assume params.id is itemId for user convenience if toggle
        // Or strictly SavedItem ID. 
        // Let's support deleting by ItemId for current user
        await AppDataSource.getRepository(SavedItem).delete({
            userId: req.user.id,
            itemId: id
        });
        res.status(200).json(successResponse({ success: true }));
    } catch (error: any) {
        res.status(500).json(errorResponse(error.message));
    }
};

export const getAlerts = async (req: Request, res: Response) => {
    try {
        const alerts = await AppDataSource.getRepository(Alert).find({
            where: { userId: req.user.id },
            order: { createdAt: 'DESC' }
        });
        res.status(200).json(successResponse(alerts));
    } catch (error: any) {
        res.status(500).json(errorResponse(error.message));
    }
};
