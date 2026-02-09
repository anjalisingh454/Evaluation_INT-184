import { Router } from 'express';
import * as usersController from '../controllers/users.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.get('/balance', usersController.getBalance);
router.get('/stats', usersController.getStats);
router.get('/watchlist', usersController.getWatchlist);
router.post('/watchlist', usersController.addToWatchlist);
router.delete('/watchlist/:id', usersController.removeFromWatchlist);
router.get('/alerts', usersController.getAlerts);

export default router;
