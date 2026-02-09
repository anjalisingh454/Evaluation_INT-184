import express, { Application, Request, Response } from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { AppDataSource } from './config/database';
import { redisClient } from './config/redis';
import logger from './utils/logger';
import authRoutes from './routes/auth.routes';
import itemRoutes from './routes/items.routes';
import bidsRoutes from './routes/bids.routes';
import usersRoutes from './routes/users.routes';
import { errorMiddleware } from './middleware/error.middleware';
import { setupSocketIO } from './websocket';
import { schedulerService } from './services/scheduler.service';

// Load environment variables
dotenv.config();

const app: Application = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 3000;

// Setup Socket.IO
export const io = new Server(httpServer, {
    cors: {
        origin: process.env.CORS_ORIGIN || '*',
        methods: ['GET', 'POST']
    }
});

// Security Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);

// Database & Redis Initialization
const init = async () => {
    try {
        await AppDataSource.initialize();
        logger.info('📦 Database connected successfully');

        await redisClient.connect();

        setupSocketIO(io);

        // Workers run in separate process (see worker.ts)
        // This allows independent scaling of API and worker services

        await schedulerService.syncAllAuctions();

    } catch (error) {
        logger.error(`❌ Initialization error: ${error}`);
        process.exit(1);
    }
};

init();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/bids', bidsRoutes);
app.use('/api/users', usersRoutes);

// Health Check with DB/Redis check
app.get('/health', async (_req: Request, res: Response) => {
    const health = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        services: {
            database: AppDataSource.isInitialized ? 'up' : 'down',
            redis: redisClient.isOpen ? 'up' : 'down'
        }
    };

    if (!AppDataSource.isInitialized || !redisClient.isOpen) {
        health.status = 'error';
        res.status(503).json(health);
    } else {
        res.status(200).json(health);
    }
});

// Error Handling
app.use(errorMiddleware);

// Start Server
const server = httpServer.listen(PORT, () => {
    logger.info(`🚀 Server running on port ${PORT}`);
    logger.info(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful Shutdown
const gracefulShutdown = async () => {
    logger.info('Received kill signal, shutting down gracefully');

    server.close(async () => {
        logger.info('Closed out remaining connections');

        try {
            if (redisClient.isOpen) {
                await redisClient.quit();
                logger.info('Redis connection closed');
            }

            if (AppDataSource.isInitialized) {
                await AppDataSource.destroy();
                logger.info('Database connection closed');
            }

            process.exit(0);
        } catch (err) {
            logger.error('Error during shutdown', err);
            process.exit(1);
        }
    });

    // Force close after 30s
    setTimeout(() => {
        logger.error('Could not close connections in time, forcefully shutting down');
        process.exit(1);
    }, 30000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
