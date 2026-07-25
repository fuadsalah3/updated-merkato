import { Router } from 'express';
import { 
  subscribe, 
  getAllSubscribers, 
  deleteSubscriber,
  getSubscriberStats 
} from '../controllers/subscriberController.js';
import auth from '../middleware/auth.js';
import admin from '../middleware/admin.js';

const router = Router();

// Public route for subscribing
router.post('/', subscribe);

// Admin-only routes
router.get('/', auth, admin, getAllSubscribers);
router.get('/stats', auth, admin, getSubscriberStats);
router.delete('/:id', auth, admin, deleteSubscriber);

export default router;
