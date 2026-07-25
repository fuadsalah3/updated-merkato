import express from 'express';
import {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
  markHelpful,
} from '../controllers/reviewController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Create review (requires auth)
router.post('/', auth, createReview);

// Get reviews for a product (public)
router.get('/product/:productId', getProductReviews);

// Update review (requires auth)
router.put('/:reviewId', auth, updateReview);

// Delete review (requires auth)
router.delete('/:reviewId', auth, deleteReview);

// Mark review as helpful (public)
router.post('/:reviewId/helpful', markHelpful);

export default router;
