import express from 'express';
import {
  initializePayment,
  verifyPayment,
  handleWebhook,
  getPaymentStatus,
} from '../controllers/paymentController.js';
import optionalAuth from '../middleware/optionalAuth.js';

const router = express.Router();

// Initialize payment (supports both logged-in and guest users)
router.post('/initialize', optionalAuth, initializePayment);

// Verify payment
router.get('/verify/:tx_ref', verifyPayment);

// Get payment status
router.get('/status/:orderId', getPaymentStatus);

// Webhook (no auth needed - Chapa will call this)
router.post('/webhook', handleWebhook);

export default router;
