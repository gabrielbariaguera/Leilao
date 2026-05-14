import { Router } from 'express';
import {
    getNotifications,
    markNotificationAsRead,
    sendPromotionNotification,
} from '../controllers/notificationController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Rotas protegidas
router.post('/send', authMiddleware, sendPromotionNotification);
router.get('/', authMiddleware, getNotifications);
router.put('/:notificationId/read', authMiddleware, markNotificationAsRead);

export default router;
