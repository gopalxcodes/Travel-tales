import { Router } from 'express';
import { checkDatabaseConnection } from '../config/supabase.js';

const router = Router();

/**
 * GET /api/health
 * Reports Express server health and safe Supabase database connectivity status
 */
router.get('/', async (req, res) => {
  const dbStatus = await checkDatabaseConnection();

  // The service is considered operational if the database is connected,
  // or gracefully degraded if credentials are still awaiting local configuration.
  const isOperational = dbStatus.status === 'connected' || dbStatus.status === 'not_configured';

  res.status(isOperational ? 200 : 503).json({
    status: dbStatus.status === 'connected' ? 'ok' : 'degraded',
    service: 'TravelTales Backend API',
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: {
      provider: 'Supabase PostgreSQL',
      status: dbStatus.status,
      message: dbStatus.message,
      ...(dbStatus.endpoint ? { endpoint: dbStatus.endpoint } : {}),
      diagnostics: dbStatus.diagnostics
    }
  });
});

export default router;
