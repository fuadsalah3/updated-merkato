import { Router } from 'express';
import {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
} from '../controllers/orderController.js';
import auth from '../middleware/auth.js';
import optionalAuth from '../middleware/optionalAuth.js';
import admin from '../middleware/admin.js';

const router = Router();

router.post('/', createOrder); // Public - no auth required for guest checkout
router.get('/', optionalAuth, getOrders); // Optional auth - works with or without login
router.get('/:id', optionalAuth, getOrder); // Optional auth - works with or without login
router.patch('/:id/status', auth, admin, updateOrderStatus);

export default router;
