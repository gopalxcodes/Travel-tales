import { Router } from 'express';
import { supabase, isSupabaseConfigured } from '../config/supabase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/auth/signup
 * Registers a new user with Supabase Auth.
 */
router.post('/signup', async (req, res, next) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Supabase authentication service is not configured on the server.'
    });
  }

  const { email, password, full_name = '' } = req.body;

  if (!email || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'A valid email address is required.'
    });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.'
    });
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: typeof full_name === 'string' ? full_name.trim() : ''
        }
      }
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
        code: error.code || 'signup_failed'
      });
    }

    const requiresEmailConfirmation = !data.session;

    res.status(201).json({
      success: true,
      message: requiresEmailConfirmation
        ? 'Account created. Please check your email to confirm registration (or disable "Confirm email" in Supabase Auth settings for local development).'
        : 'Account created and authenticated successfully.',
      requiresEmailConfirmation,
      user: data.user,
      session: data.session || null
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/login
 * Authenticates an existing user and returns a Supabase JWT session.
 */
router.post('/login', async (req, res, next) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Supabase authentication service is not configured on the server.'
    });
  }

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.'
    });
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password
    });

    if (error) {
      const isUnconfirmed = error.message?.toLowerCase().includes('not confirmed') || error.code === 'email_not_confirmed';
      return res.status(400).json({
        success: false,
        message: isUnconfirmed
          ? 'Email address has not been confirmed yet. Please verify your email or toggle off "Confirm email" in Supabase Dashboard > Authentication > Providers > Email.'
          : (error.message || 'Invalid login credentials.'),
        code: error.code || 'invalid_credentials'
      });
    }

    res.json({
      success: true,
      message: 'Login successful.',
      user: data.user,
      session: data.session
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/me
 * Returns current authenticated user details verified via Bearer JWT.
 */
router.get('/me', requireAuth, (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user.id,
      email: req.user.email,
      user_metadata: req.user.user_metadata,
      created_at: req.user.created_at
    }
  });
});

/**
 * POST /api/auth/logout
 * Client-side session termination endpoint.
 */
router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.'
  });
});

export default router;
