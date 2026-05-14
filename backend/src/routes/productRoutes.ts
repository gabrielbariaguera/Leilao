import { Router } from 'express';
import {
    createProduct,
    deleteProduct,
    getAllProducts,
    getProductById,
    getUserBids,
    getUserProducts,
    placeBid,
    updateProduct,
} from '../controllers/productController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Rotas públicas
router.get('/', getAllProducts);

// Rotas protegidas e rotas especiais precisam vir antes de /:id
router.get('/user/my-products', authMiddleware, getUserProducts);
router.get('/user/my-bids', authMiddleware, getUserBids);
router.post('/:id/bids', authMiddleware, placeBid);
router.get('/:id', getProductById);

// Rotas protegidas
router.post('/', authMiddleware, createProduct);
router.put('/:id', authMiddleware, updateProduct);
router.delete('/:id', authMiddleware, deleteProduct);

export default router;
