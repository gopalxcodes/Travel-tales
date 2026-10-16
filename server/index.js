/**
 * TravelTales Node.js & Express Backend Server
 * Phase 1: Core scaffold, health checks, CORS, and environment configuration
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import healthRouter from './routes/health.js';
import authRouter from './routes/auth.js';
import destinationsRouter from './routes/destinations.js';
import tripsRouter from './routes/trips.js';
import activitiesRouter from './routes/activities.js';
import favoritesRouter from './routes/favorites.js';
import reviewsRouter from './routes/reviews.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// Resolve directory paths for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from server/.env, fallback to root .env
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// 1. CORS Configuration for local Vite frontend
const allowedOrigins = [
  CLIENT_ORIGIN,
  'http://localhost:5173',
  'http://127.0.0.1:5173'
];

const isProduction = process.env.NODE_ENV === 'production';

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, postman)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    if (isProduction) {
      return callback(new Error('CORS policy: Request origin not allowed'));
    }
    return callback(null, true); // Permissive in local development
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// 2. Request Parsing Middleware with explicit size limits
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// 3. Simple Request Logging in Development
if (process.env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl} ${res.statusCode} (${duration}ms)`);
    });
    next();
  });
}

// 4. API Routes
app.get('/', (req, res) => {
  res.json({
    service: 'TravelTales Backend API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      destinations: '/api/destinations',
      trips: '/api/trips',
      activities: '/api/activities',
      favorites: '/api/favorites',
      reviews: '/api/reviews'
    },
    status: 'Running'
  });
});

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/destinations', destinationsRouter);
app.use('/api/trips', tripsRouter);
app.use('/api/activities', activitiesRouter);
app.use('/api/favorites', favoritesRouter);
app.use('/api/reviews', reviewsRouter);

// 5. 404 & Centralized Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

// 6. Start Server Listener (only if executed directly as entrypoint and not in test mode)
const isMain = process.argv[1] && (
  path.resolve(process.argv[1]) === __filename ||
  path.resolve(process.argv[1]) === path.resolve(__dirname, 'index.js')
);

if (isMain && process.env.NODE_ENV !== 'test') {
  const server = app.listen(PORT, () => {
    console.log(`\n=================================================`);
    console.log(`🚀 TravelTales Backend running on http://localhost:${PORT}`);
    console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`🔒 Client Origin: ${CLIENT_ORIGIN}`);
    console.log(`=================================================\n`);
  });

  const handleShutdown = () => {
    console.log('\nGracefully shutting down TravelTales backend...');
    server.close(() => {
      console.log('Server closed successfully.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', handleShutdown);
  process.on('SIGINT', handleShutdown);
}

export default app;
