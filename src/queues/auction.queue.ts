import { Queue } from 'bullmq';
import dotenv from 'dotenv';

dotenv.config();

const connection = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    // password: process.env.REDIS_PASSWORD
};

export const auctionQueue = new Queue('auction-lifecycle', {
    connection,
    defaultJobOptions: {
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 1000 // Start with 1 second, doubles each retry
        },
        removeOnComplete: {
            age: 3600, // Keep completed jobs for 1 hour
            count: 1000 // Keep max 1000 completed jobs
        },
        removeOnFail: {
            age: 7 * 24 * 3600 // Keep failed jobs for 7 days for debugging
        }
    }
});

export const JOB_TYPES = {
    ACTIVATE_AUCTION: 'activate-auction',
    END_AUCTION: 'end-auction',
    ENDING_SOON: 'ending-soon',
    NOTIFY_OUTBID: 'notify-outbid',
    AUCTION_REMINDER: 'auction-reminder'
};
