import { Router } from 'express';
import passport from '../config/passport.js';
import jwt from 'jsonwebtoken';
import { register, login, getMe, logout } from '../controllers/authController.js';
import { registerValidator, loginValidator } from '../validators/authValidator.js';
import auth from '../middleware/auth.js';

const router = Router();

router.post('/register', registerValidator, register);
router.post('/login', loginValidator, login);
router.get('/me', auth, getMe);
router.post('/logout', auth, logout);

// Google OAuth routes (only if configured)
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  router.get(
    '/google',
    passport.authenticate('google', { scope: ['profile', 'email'], session: false })
  );

  router.get(
    '/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: '/login?error=google' }),
    (req, res) => {
      try {
        const token = jwt.sign({ id: req.user.id, role: req.user.role }, process.env.JWT_SECRET, {
          expiresIn: '7d',
        });

        const clientURL = process.env.CLIENT_URL || 'http://localhost:3000';
        res.redirect(`${clientURL}/auth/google/callback?token=${token}`);
      } catch (error) {
        console.error('Google callback error:', error);
        res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/login?error=auth`);
      }
    }
  );
}

export default router;
