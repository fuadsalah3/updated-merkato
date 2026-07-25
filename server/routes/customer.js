import express from 'express';
import {
  getAllCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerStats,
} from '../controllers/customerController.js';
import auth from '../middleware/auth.js';
import admin from '../middleware/admin.js';

const router = express.Router();

// All customer routes require authentication and admin privileges
router.use(auth, admin);

router.get('/', getAllCustomers);
router.get('/stats', getCustomerStats);
router.get('/:id', getCustomer);
router.put('/:id', updateCustomer);
router.delete('/:id', deleteCustomer);

export default router;
