import express from 'express';
import {
  validateCoupon,
  createCoupon,
  getAllCoupons,
  getCoupon,
  updateCoupon,
  deleteCoupon,
} from '../controllers/couponController.js';
import auth from '../middleware/auth.js';
import admin from '../middleware/admin.js';

const router = express.Router();

// Validate coupon (public/authenticated)
router.post('/validate', validateCoupon);

// Admin routes
router.post('/', auth, admin, createCoupon);
router.get('/', auth, admin, getAllCoupons);
router.get('/:id', auth, admin, getCoupon);
router.put('/:id', auth, admin, updateCoupon);
router.delete('/:id', auth, admin, deleteCoupon);

export default router;
