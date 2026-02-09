import { Router } from 'express';
import * as itemsController from '../controllers/items.controller';
import { authMiddleware, requireRole } from '../middleware/auth.middleware';
import { validationMiddleware } from '../middleware/validation.middleware';
import { CreateAuctionItemDto, UpdateAuctionItemDto } from '../dto/auction-item.dto';
import { UserRole } from '../models/User';

const router = Router();

// Public routes
router.get('/', itemsController.getItems);
router.get('/trending', itemsController.getTrending);
router.get('/featured', itemsController.getFeatured);
router.get('/:id', itemsController.getItemById);

// Protected routes (Admin/Auctioneer only)
router.post(
    '/',
    authMiddleware,
    requireRole([UserRole.ADMIN, UserRole.AUCTIONEER]),
    validationMiddleware(CreateAuctionItemDto),
    itemsController.createItem
);

router.put(
    '/:id',
    authMiddleware,
    requireRole([UserRole.ADMIN, UserRole.AUCTIONEER]),
    validationMiddleware(UpdateAuctionItemDto),
    itemsController.updateItem
);

router.delete(
    '/:id',
    authMiddleware,
    requireRole([UserRole.ADMIN]),
    itemsController.deleteItem
);

export default router;
