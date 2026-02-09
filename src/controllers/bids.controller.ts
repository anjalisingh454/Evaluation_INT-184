import { Request, Response } from 'express';
import { bidsService } from '../services/bids.service';
import { successResponse, errorResponse } from '../utils/response';
import logger from '../utils/logger';

export const placeBid = async (req: Request, res: Response) => {
    try {
        const userId = req.user.id;
        const itemId = req.params.id;
        const result = await bidsService.placeBid(userId, itemId, req.body);

        // In a real app, we would emit socket event here
        // io.to(`auction:${itemId}`).emit('new_bid', { bid: result.bid, auction: result.auction });

        res.status(201).json(successResponse(result));
    } catch (error: any) {
        logger.error(`Place bid error: ${error.message}`);
        const status = error.status || 500;
        res.status(status).json(errorResponse(error.message));
    }
};

export const getItemBids = async (req: Request, res: Response) => {
    try {
        const result = await bidsService.getBidsByItem(req.params.id);
        res.status(200).json(successResponse(result));
    } catch (error: any) {
        res.status(500).json(errorResponse(error.message));
    }
};

export const getMyBids = async (req: Request, res: Response) => {
    try {
        const result = await bidsService.getUserBids(req.user.id);
        res.status(200).json(successResponse(result));
    } catch (error: any) {
        res.status(500).json(errorResponse(error.message));
    }
};

export const getMyWinningBids = async (req: Request, res: Response) => {
    try {
        const result = await bidsService.getWinningBids(req.user.id);
        res.status(200).json(successResponse(result));
    } catch (error: any) {
        res.status(500).json(errorResponse(error.message));
    }
}
