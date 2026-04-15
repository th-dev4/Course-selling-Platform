import express from 'express';
import 'express-async-errors';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import razorpayRouter from './razorpayRoutes.js';
import authRouter from './authRoutes.js';
import uploadRouter from './uploadRoutes.js';
import coursesRouter from './coursesRoutes.js';
import enrollmentsRouter from './enrollmentsRoutes.js';
import progressRouter from './progressRoutes.js';
import adminRouter from './adminRoutes.js';
import usersRouter from './usersRoutes.js';
import applicationsRouter from './applicationsRoutes.js';
import configRouter from './configRoutes.js';
import webhookRouter from './webhookRoutes.js';
import adminPaymentRouter from './adminPaymentRoutes.js';
import contactRouter from './contactRoutes.js';
import blogsRouter from './blogsRoutes.js';
import studentStoriesRouter from './studentStoriesRoutes.js';
import gamificationRouter from './gamificationRoutes.js';
import lessonsRouter from './lessonsRoutes.js';
import instructorRouter from './instructorRoutes.js';
import questionsRouter from './questionsRoutes.js';
import { initDb } from './db.js';
import path from 'path';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { setIO } from './realtime.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 4000;

const corsOptions = {
  origin:
    process.env.NODE_ENV === 'production'
      ? process.env.FRONTEND_URL
      : [
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:5175',
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:3002',
        'http://192.168.0.20:3000',
      ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));
// Ensure Express responds to preflight requests
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(path.resolve('server', 'uploads')));

if (process.env.NODE_ENV === 'production') {
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );
}

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get('/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/razorpay', razorpayRouter);
app.use('/api/auth', authRouter);
app.use('/api/media', uploadRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/enrollments', enrollmentsRouter);
app.use('/api/progress', progressRouter);
app.use('/api/admin', adminRouter);
app.use('/api/admin', adminPaymentRouter);
app.use('/api/users', usersRouter);
app.use('/api/applications', applicationsRouter);
app.use('/api/config', configRouter);
app.use('/api/webhook', webhookRouter);
app.use('/api/contact', contactRouter);
app.use('/api/blogs', blogsRouter);
app.use('/api/student-stories', studentStoriesRouter);
app.use('/api/gamification', gamificationRouter);
app.use('/api/lessons', lessonsRouter);
app.use('/api/instructor', instructorRouter);
app.use('/api', questionsRouter);

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret || String(secret).trim() === '') {
      return res.status(500).json({ error: 'Server configuration error' });
    }
    req.user = jwt.verify(token, secret);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  next();
}

// Initialize DB on demand
app.post('/api/init-db', authMiddleware, requireAdmin, async (_req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).json({ error: 'Not found' });
  }
  try {
    await initDb();
    return res.json({ message: 'Database initialized' });
  } catch (err) {
    console.error('Init DB error', err);
    return res.status(500).json({ error: 'Failed to initialize database' });
  }
});

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  console.error('Unhandled error', err);
  return res.status(500).json({ error: 'Server error' });
});

const io = new SocketIOServer(server, {
  cors: {
    origin:
      process.env.NODE_ENV === 'production'
        ? process.env.FRONTEND_URL
        : ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://192.168.0.20:3000'],
    credentials: true,
  },
});
setIO(io);

io.on('connection', (socket) => {
  socket.on('disconnect', () => { });
});

server.listen(PORT, '0.0.0.0', () => {
  console.info(`Razorpay card-only server running on http://localhost:${PORT}`);
});
