import { Worker, Job } from 'bullmq';
import { AppDataSource } from '../config/database';
import { AuctionItem, AuctionStatus } from '../models/AuctionItem';
import { JOB_TYPES } from '../queues/auction.queue';
import { io } from '../index';
import logger from '../utils/logger';

const connection = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
};

export const setupWorker = () => {
    const worker = new Worker('auction-lifecycle', async (job: Job) => {
        logger.info(`Processing job ${job.name} for auction ${job.data.auctionId}`);

        const auctionRepository = AppDataSource.getRepository(AuctionItem);
        const auction = await auctionRepository.findOne({
            where: { id: job.data.auctionId },
            relations: ['winner']
        });

        if (!auction) {
            logger.error(`Auction ${job.data.auctionId} not found`);
            return;
        }

        if (job.name === JOB_TYPES.ACTIVATE_AUCTION) {
            // Idempotency: Check if already live or ended
            if (auction.status !== AuctionStatus.UPCOMING) {
                return;
            }

            // Check start time (if delayed job ran early? unlikely but safe)
            if (auction.startTime && new Date() < auction.startTime) {
                // Re-schedule? or just ignore if difference is small
                return;
            }

            auction.status = AuctionStatus.LIVE;
            await auctionRepository.save(auction);

            if (io) {
                io.to(`auction:${auction.id}`).emit('auction_status_changed', {
                    auctionId: auction.id,
                    status: AuctionStatus.LIVE
                });
            }
            logger.info(`Auction ${auction.id} activated`);

        } else if (job.name === JOB_TYPES.END_AUCTION) {
            // Idempotency: Check if already ended
            if (auction.status === AuctionStatus.ENDED || auction.status === AuctionStatus.SOLD) {
                return;
            }

            // Check if extended (Anti-sniping check)
            if (auction.endTime > new Date()) {
                logger.info(`Auction ${auction.id} was extended, ignoring premature end job`);
                return;
            }

            // Determine status
            const newStatus = auction.currentBid && auction.currentBid > 0
                ? AuctionStatus.SOLD
                : AuctionStatus.ENDED;

            auction.status = newStatus;
            await auctionRepository.save(auction);

            // Emit appropriate event based on status
            if (io) {
                const eventName = newStatus === AuctionStatus.SOLD ? 'auction_sold' : 'auction_expired';
                io.to(`auction:${auction.id}`).emit(eventName, {
                    auctionId: auction.id,
                    status: newStatus,
                    winnerId: auction.winnerId,
                    winningBid: auction.currentBid
                });
            }
            logger.info(`Auction ${auction.id} ended with status ${newStatus}`);

        } else if (job.name === JOB_TYPES.ENDING_SOON) {
            // Idempotency: Check if auction is still live
            if (auction.status !== AuctionStatus.LIVE) {
                return;
            }

            const timeRemaining = auction.endTime.getTime() - Date.now();
            // If extended, this job might be too early
            if (timeRemaining > 65000) {
                logger.info(`Auction ${auction.id} was extended, ending soon notification too early`);
                return;
            }

            if (io) {
                io.to(`auction:${auction.id}`).emit('auction_ending_soon', {
                    auctionId: auction.id,
                    endsAt: auction.endTime,
                    timeRemaining
                });
            }
            logger.info(`Sent ending soon notification for auction ${auction.id}`);

        } else if (job.name === JOB_TYPES.NOTIFY_OUTBID) {
            // Send outbid notification to the user who was outbid
            if (io) {
                io.to(`user:${job.data.userId}`).emit('outbid_notification', {
                    auctionId: job.data.auctionId,
                    newBidAmount: job.data.newBidAmount,
                    auctionTitle: auction.title
                });
            }
            logger.info(`Sent outbid notification to user ${job.data.userId} for auction ${job.data.auctionId}`);

        } else if (job.name === JOB_TYPES.AUCTION_REMINDER) {
            // Idempotency: Check if auction is still live
            if (auction.status !== AuctionStatus.LIVE) {
                return;
            }

            const timeRemaining = auction.endTime.getTime() - Date.now();
            // If extended, check if still relevant
            if (timeRemaining > 6 * 60 * 1000) {
                logger.info(`Auction ${auction.id} was extended, reminder too early`);
                return;
            }

            if (io) {
                io.to(`auction:${auction.id}`).emit('auction_reminder', {
                    auctionId: auction.id,
                    endsAt: auction.endTime,
                    timeRemaining,
                    title: auction.title
                });
            }
            logger.info(`Sent 5-minute reminder for auction ${auction.id}`);
        }

    }, {
        connection,
        concurrency: 5,
        settings: {
            backoffStrategy: (attemptsMade: number) => {
                // Exponential backoff: 1s, 2s, 4s, 8s, max 30s
                return Math.min(1000 * Math.pow(2, attemptsMade), 30000);
            }
        }
    });

    worker.on('completed', async (job) => {
        logger.info(`Job ${job.id} completed`);
        // Jobs are auto-removed by queue config, but we can add custom logic here
    });

    worker.on('failed', async (job, err) => {
        logger.error(`Job ${job?.id} failed: ${err.message}`);
        // Failed jobs are kept for 7 days by queue config for debugging
    });

    return worker;
};
