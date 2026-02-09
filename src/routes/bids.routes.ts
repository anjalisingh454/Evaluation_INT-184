import { Router } from 'express';
import * as bidsController from '../controllers/bids.controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { validationMiddleware } from '../middleware/validation.middleware';
import { PlaceBidDto } from '../dto/place-bid.dto';

const router = Router();

// Get bids for an item (Public) - Note: Conflict with items routes if not careful with paths
// Usually separate resource: /api/items/:id/bids
// We will register this router at /api/bids or reuse item router?
// Let's assume we register this at /api (so paths are absolute in router) or handle in index.ts
// Best practice: /api/items/:id/bids is usually under items router, or standalone.
// Here we define paths relative to where it's mounted.
// If mounted at /api/bids, then paths are like /items/:id

router.get('/items/:id', bidsController.getItemBids); // GET /api/bids/items/:id

router.post(
    '/items/:id',
    authMiddleware,
    validationMiddleware(PlaceBidDto),
    bidsController.placeBid
); // POST /api/bids/items/:id

router.get('/my-bids', authMiddleware, bidsController.getMyBids); // GET /api/bids/my-bids
router.get('/my-winning-bids', authMiddleware, bidsController.getMyWinningBids); // GET /api/bids/my-winning-bids

export default router;
