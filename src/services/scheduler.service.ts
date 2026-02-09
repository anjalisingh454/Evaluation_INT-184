import { auctionQueue, JOB_TYPES } from '../queues/auction.queue';
import { AuctionItem, AuctionStatus } from '../models/AuctionItem';
import { AppDataSource } from '../config/database';
import logger from '../utils/logger';

export class SchedulerService {

    async scheduleAuctionStart(auction: AuctionItem) {
        if (!auction.startTime) return;

        const delay = auction.startTime.getTime() - Date.now();
        if (delay <= 0) return; // Already passed

        await auctionQueue.add(
            JOB_TYPES.ACTIVATE_AUCTION,
            { auctionId: auction.id },
            {
                delay,
                jobId: `activate:${auction.id}` // Deduplication
            }
        );
        logger.info(`Scheduled start for auction ${auction.id} in ${delay}ms`);
    }

    async scheduleAuctionEnd(auction: AuctionItem) {
        const delay = auction.endTime.getTime() - Date.now();
        if (delay <= 0) return;

        // Schedule ending soon warning (60 seconds before end)
        if (delay > 60000) {
            await auctionQueue.add(
                JOB_TYPES.ENDING_SOON,
                { auctionId: auction.id },
                {
                    delay: delay - 60000,
                    jobId: `ending-soon:${auction.id}:${auction.endTime.getTime()}`
                }
            );
            logger.info(`Scheduled ending soon for auction ${auction.id}`);
        }

        // Schedule auction reminder (5 minutes before end)
        if (delay > 5 * 60 * 1000) {
            await auctionQueue.add(
                JOB_TYPES.AUCTION_REMINDER,
                { auctionId: auction.id },
                {
                    delay: delay - (5 * 60 * 1000),
                    jobId: `reminder:${auction.id}:${auction.endTime.getTime()}`
                }
            );
            logger.info(`Scheduled reminder for auction ${auction.id}`);
        }

        // Schedule auction end
        await auctionQueue.add(
            JOB_TYPES.END_AUCTION,
            { auctionId: auction.id },
            {
                delay,
                jobId: `end:${auction.id}:${auction.endTime.getTime()}`
            }
        );
        logger.info(`Scheduled end for auction ${auction.id} in ${delay}ms`);
    }

    async syncAllAuctions() {
        // Called on startup to ensure all active/upcoming auctions have jobs
        const repository = AppDataSource.getRepository(AuctionItem);
        const activeAuctions = await repository.find({
            where: [
                { status: AuctionStatus.UPCOMING },
                { status: AuctionStatus.LIVE }
            ]
        });

        logger.info(`Syncing jobs for ${activeAuctions.length} auctions`);

        for (const auction of activeAuctions) {
            if (auction.status === AuctionStatus.UPCOMING) {
                await this.scheduleAuctionStart(auction);
            }
            await this.scheduleAuctionEnd(auction);
        }
    }
}

export const schedulerService = new SchedulerService();
