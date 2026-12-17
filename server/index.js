import crypto from 'crypto';
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';

import authRoutes from './routes/authRoutes.js';
import groupRoutes from './routes/groupRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import partnerRoutes from './routes/partnerRoutes.js';
import userRoutes from './routes/userRoutes.js';
import lostFoundRoutes from './routes/lostFoundRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import newsEventRoutes from './routes/newsEventRoutes.js';
import { createRateLimiter } from './middleware/rateLimit.js';
import { startBackgroundJobs } from './services/backgroundJobs.js';

dotenv.config({ path: './server/.env' });
dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === 'production';

// Security headers (CSP relaxed slightly for inline styles used by React)
app.use(
  helmet({
    contentSecurityPolicy: isProd ? undefined : false
  })
);

// CORS allowlist in production, permissive in local dev
app.use(
  cors({
    origin: isProd && process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true,
    credentials: true
  })
);

app.use(express.json({ limit: '1mb' }));

// Correlation ID & structured request observability
app.use((req, res, next) => {
  const correlationId = req.headers['x-correlation-id'] || crypto.randomUUID();
  req.correlationId = correlationId;
  res.setHeader('X-Correlation-Id', correlationId);

  if (process.env.NODE_ENV !== 'test' && req.url.startsWith('/api')) {
    const start = Date.now();
    res.on('finish', () => {
      console.log(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          correlationId,
          method: req.method,
          path: req.originalUrl,
          status: res.statusCode,
          duration_ms: Date.now() - start
        })
      );
    });
  }
  next();
});

// Rate limiting
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many authentication attempts. Please wait a few minutes.'
});
const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 240,
  message: 'Too many API requests. Please slow down.'
});

// API Routes
app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/partners', partnerRoutes);
app.use('/api/users', userRoutes);
app.use('/api/lost-found', lostFoundRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/news-events', newsEventRoutes);

app.get('/api/health', async (req, res) => {
  let dbStatus = 'UP';
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbStatus = 'DOWN';
  }

  const statusCode = dbStatus === 'UP' ? 200 : 503;
  res.status(statusCode).json({
    status: dbStatus === 'UP' ? 'online' : 'degraded',
    app: 'UniConnect',
    uptime: process.uptime(),
    database: dbStatus,
    time: new Date().toISOString(),
    concepts: ['API Endpoints', 'Database', 'Authentication', 'Background Jobs', 'Reporting - PDF', 'Caching Logic', 'Test Suite']
  });
});

// Serve static frontend in production
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.join(__dirname, '../dist');

app.use(express.static(distPath));
app.get('{*path}', (req, res, next) => {
  if (req.url.startsWith('/api')) return next();
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.send('UniConnect API is running...');
    }
  });
});

// Start background jobs runner & HTTP server outside of test mode
if (process.env.NODE_ENV !== 'test') {
  startBackgroundJobs();
  app.listen(PORT, () => {
    console.log(`UniConnect API Server running on port ${PORT}`);
  });
}

export default app;
