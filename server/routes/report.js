import { Router } from 'express';
import { getReports, getHomeStats } from '../controllers/reportController.js';
import auth from '../middleware/auth.js';
import admin from '../middleware/admin.js';

const router = Router();

router.get('/', auth, admin, getReports);
router.get('/home-stats', getHomeStats); // Public endpoint for home page

export default router;
