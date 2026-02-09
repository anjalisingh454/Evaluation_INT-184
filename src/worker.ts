import dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { createClient } from 'redis';
import { AppDataSource } from './config/database';
import { setupWorker } from './workers/auction.worker';
import logger from './utils/logger';

dotenv.config();

// Create separate Redis client for worker
const workerRedisClient = createClient({
    url: process.env.REDIS_URL || `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`
});

workerRedisClient.on('error', (err) => logger.error('Worker Redis Client Error', err));
workerRedisClient.on('connect', () => logger.info('✅ Worker Redis Client Connected'));

const init = async () => {
    try {
        // Initialize database WITHOUT synchronization (backend handles that)
        const workerDataSource = new DataSource({
            ...AppDataSource.options,
            synchronize: false // Worker should never sync, only backend does
        });

        await workerDataSource.initialize();
        logger.info('📦 Worker: Database connected successfully');

        await workerRedisClient.connect();
        logger.info('📦 Worker: Redis connected successfully');

        const worker = setupWorker();
        logger.info('🔧 Worker started and processing jobs');

        // Graceful shutdown
        const shutdown = async () => {
            logger.info('Worker shutting down gracefully...');
            await worker.close();
            logger.info('Worker closed');

            if (workerRedisClient.isOpen) {
                await workerRedisClient.quit();
                logger.info('Redis connection closed');
            }

            if (workerDataSource.isInitialized) {
                await workerDataSource.destroy();
                logger.info('Database connection closed');
            }

            process.exit(0);
        };

        process.on('SIGTERM', shutdown);
        process.on('SIGINT', shutdown);

    } catch (error) {
        logger.error(`❌ Worker initialization error: ${error}`);
        process.exit(1);
    }
};

init();
