import { Router } from 'express';
import { forceClose, listExpiringSoon } from '../controllers/debugController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/expiring-soon', authMiddleware, listExpiringSoon);
router.post('/force-close/:id', authMiddleware, forceClose);

export default router;
