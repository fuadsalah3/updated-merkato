import jwt from 'jsonwebtoken';
import { supabase } from '../config/supabase.js';

// Optional authentication - sets req.user if token is valid, but doesn't block if no token
const optionalAuth = async (req, res, next) => {
  try {
    let token;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    // If no token, just continue without setting req.user
    if (!token) {
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      const { data: user, error } = await supabase
        .from('users')
        .select('id, name, email, role, avatar')
        .eq('id', decoded.id)
        .single();
      
      if (user && !error) {
        req.user = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      }
    } catch (error) {
      // Invalid or expired token - just continue without setting req.user
      console.log('Optional auth - invalid token:', error.message);
    }

    next();
  } catch (error) {
    // On any error, just continue without authentication
    next();
  }
};

export default optionalAuth;
