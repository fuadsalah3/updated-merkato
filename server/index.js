import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/product.js';
import orderRoutes from './routes/order.js';
import reportRoutes from './routes/report.js';
import subscriberRoutes from './routes/subscriber.js';
import customerRoutes from './routes/customer.js';
import paymentRoutes from './routes/payment.js';
import reviewRoutes from './routes/review.js';
import couponRoutes from './routes/coupon.js';
import chatRoutes from './routes/chat.js';
import { cleanupCancelledOrders } from './controllers/orderController.js';

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:3000',
  'http://localhost:5000',
].filter(Boolean);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

// SECURITY FIX: Authenticate Socket.IO connections
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  
  if (!token) {
    socket.userRole = 'guest';
    socket.userId = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    socket.userRole = decoded.role || 'customer';
    next();
  } catch (err) {
    console.error('Socket auth error:', err.message);
    socket.userRole = 'guest';
    socket.userId = null;
    next();
  }
});

// Make io accessible to routes
app.set('io', io);

app.use(helmet({
  contentSecurityPolicy: false,
}));

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: 'Too many attempts, please try again after 15 minutes',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: {
    success: false,
    message: 'Too many requests, please slow down',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: {
    success: false,
    message: 'Too many order attempts, please try again later',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/products', generalLimiter, productRoutes);
app.use('/api/orders', orderLimiter, orderRoutes);
app.use('/api/reports', generalLimiter, reportRoutes);
app.use('/api/subscribe', orderLimiter, subscriberRoutes);
app.use('/api/customers', generalLimiter, customerRoutes);
app.use('/api/payment', orderLimiter, paymentRoutes);
app.use('/api/reviews', generalLimiter, reviewRoutes);
app.use('/api/coupons', generalLimiter, couponRoutes);
app.use('/api/chat', orderLimiter, chatRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'Merkato API is running' });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});

const distPath = join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('*', (_req, res) => {
  res.sendFile(join(distPath, 'index.html'));
});

app.use((err, req, res, _next) => {
  console.error('=== ERROR OCCURRED ===');
  console.error('URL:', req.method, req.originalUrl);
  console.error('Body:', req.body);
  console.error('Error:', err);
  console.error('Stack:', err.stack);
  res.status(500).json({ success: false, message: 'Internal server error', error: err.message });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id} (Role: ${socket.userRole})`);

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

const isVercel = !!process.env.VERCEL;

if (!isVercel) {
  const start = async () => {
    httpServer.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`Socket.IO ready for real-time updates`);

      cleanupCancelledOrders();
      setInterval(cleanupCancelledOrders, 6 * 60 * 60 * 1000);
    });
  };
  start();
} else {
  cleanupCancelledOrders().catch(() => {});
}

const ioEmitFiltered = (event, data) => {
  try {
    if (!io || !io.sockets) return;
    if (event === 'order:created' || event === 'order:updated') {
      io.sockets.sockets.forEach((socket) => {
        if (socket.userRole === 'admin') {
          socket.emit(event, data);
        } else if (socket.userId && data.user && String(data.user) === String(socket.userId)) {
          socket.emit(event, data);
        }
      });
    } else {
      io.emit(event, data);
    }
  } catch {}
};

io.emitFiltered = ioEmitFiltered;

export { io };
export default app;
