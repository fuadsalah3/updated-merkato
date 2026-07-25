import { Router } from 'express';
import { chat } from '../controllers/chatController.js';
import auth from '../middleware/auth.js';

const router = Router();

router.post('/', auth, chat);

export default router;
