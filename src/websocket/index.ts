import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt';
import { redisClient } from '../config/redis';
import logger from '../utils/logger';

// Interface for typed events
interface ServerToClientEvents {
    new_bid: (data: any) => void;
    auction_extended: (data: { auctionId: string; newEndTime: Date }) => void;
    viewer_count: (data: { count: number }) => void;
    auction_status_changed: (data: { auctionId: string; status: string }) => void;
    auction_ending_soon: (data: { auctionId: string; endsAt: Date; timeRemaining: number }) => void;
    auction_sold: (data: { auctionId: string; status: string; winnerId: string; winningBid: number }) => void;
    auction_expired: (data: { auctionId: string; status: string; winnerId?: string; winningBid?: number }) => void;
    auction_reminder: (data: { auctionId: string; endsAt: Date; timeRemaining: number; title: string }) => void;
    outbid_notification: (data: { auctionId: string; newBidAmount: number; auctionTitle: string }) => void;
    error: (data: { message: string }) => void;
}

interface ClientToServerEvents {
    join_auction: (auctionId: string) => void;
    leave_auction: (auctionId: string) => void;
}

interface InterServerEvents {
    ping: () => void;
}

interface SocketData {
    user: {
        id: string;
        email: string;
        role: string;
    };
}

export const setupSocketIO = (io: Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>) => {
    // Authentication Middleware
    io.use((socket, next) => {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

        if (!token) {
            return next(new Error('Authentication error'));
        }

        try {
            const decoded = jwt.verify(token, jwtConfig.secret) as any;
            socket.data.user = decoded;
            next();
        } catch (err) {
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket) => {
        logger.info(`Socket connected: ${socket.id} (User: ${socket.data.user?.id})`);

        socket.on('join_auction', async (auctionId: string) => {
            await socket.join(`auction:${auctionId}`);
            logger.info(`User ${socket.data.user?.id} joined auction ${auctionId}`);

            // Increment viewer count
            if (redisClient.isOpen) {
                const key = `auction:${auctionId}:viewers`;
                await redisClient.sAdd(key, socket.id); // Add socket ID to set
                const count = await redisClient.sCard(key);
                io.to(`auction:${auctionId}`).emit('viewer_count', { count });
            }
        });

        socket.on('leave_auction', async (auctionId: string) => {
            await socket.leave(`auction:${auctionId}`);
            if (redisClient.isOpen) {
                const key = `auction:${auctionId}:viewers`;
                await redisClient.sRem(key, socket.id);
                const count = await redisClient.sCard(key);
                io.to(`auction:${auctionId}`).emit('viewer_count', { count });
            }
        });

        socket.on('disconnect', async () => {
            // Cleanup viewer counts
            // This is tricky without knowing which rooms were joined as redis keys are auction specific.
            // We could track rooms in socket.rooms before disconnect?
            // But `disconnect` event fires after rooms are cleared locally?
            // Actually `socket.rooms` might be empty.
            // Best practice: Store user's active rooms in another Redis set or rely on iterate scan?
            // For this MVP, we might rely on TTL or just acknowledge limitation.
            // OR: `disconnecting` event has access to rooms.
        });

        socket.on('disconnecting', async () => {
            // Remove from set for all auction rooms
            if (redisClient.isOpen) {
                for (const room of socket.rooms) {
                    if (room.startsWith('auction:')) {
                        const auctionId = room.split(':')[1];
                        const key = `auction:${auctionId}:viewers`;
                        await redisClient.sRem(key, socket.id);
                        const count = await redisClient.sCard(key);
                        io.to(room).emit('viewer_count', { count });
                    }
                }
            }
        });
    });
};
