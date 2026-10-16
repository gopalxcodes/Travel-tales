import { isSupabaseConfigured, createUserClient, getSupabaseClient } from '../config/supabase.js';

/**
 * Middleware: Requires a valid Supabase JWT Bearer token.
 * Attaches authenticated user object (req.user) and scoped client (req.supabase).
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please provide a valid Bearer token in the Authorization header.'
    });
  }

  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Supabase authentication is not configured on the backend server.'
    });
  }

  const token = authHeader.split(' ')[1]?.trim();
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Invalid Authorization header format. Expected "Bearer <token>".'
    });
  }

  try {
    const userClient = createUserClient(token);
    const { data: { user }, error } = await userClient.auth.getUser();

    if (error || !user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid, expired, or revoked authentication session.',
        error: error ? error.message : undefined
      });
    }

    req.user = user;
    req.token = token;
    req.supabase = userClient;
    next();
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Failed to verify authentication token.',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
}

/**
 * Middleware: Populates req.user and req.supabase if token is provided,
 * but does not reject unauthenticated visitors.
 */
export async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  req.user = null;
  req.supabase = getSupabaseClient();

  if (authHeader && authHeader.startsWith('Bearer ') && isSupabaseConfigured()) {
    const token = authHeader.split(' ')[1]?.trim();
    if (token) {
      try {
        const userClient = createUserClient(token);
        const { data: { user } } = await userClient.auth.getUser();
        if (user) {
          req.user = user;
          req.token = token;
          req.supabase = userClient;
        }
      } catch (err) { // eslint-disable-line no-unused-vars
        // Graceful fallback to anonymous client
      }
    }
  }

  next();
}
