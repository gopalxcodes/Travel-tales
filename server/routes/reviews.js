import { Router } from 'express';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { getSupabaseClient, isSupabaseConfigured } from '../config/supabase.js';

const router = Router();
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ALLOWED_TRAVELLER_TYPES = ['Solo', 'Couple', 'Family with Kids', 'Friends', 'Senior Travellers'];

/**
 * GET /api/reviews
 * Fetches public reviews, optionally filtered by destinationId.
 */
router.get('/', optionalAuth, async (req, res, next) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Database service is not configured. Please configure server/.env.'
    });
  }

  const { destinationId, limit = 20, offset = 0 } = req.query;

  try {
    const supabase = req.supabase || getSupabaseClient();
    let query = supabase
      .from('reviews')
      .select('id, destination_id, user_id, rating, title, content, visit_month, traveller_type, is_verified_visit, created_at, updated_at')
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (destinationId) {
      query = query.eq('destination_id', destinationId.trim().toLowerCase());
    }

    const { data, error } = await query;

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch reviews.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    res.json({
      success: true,
      data: data || [],
      count: data?.length || 0
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/reviews
 * Creates a new destination review for the authenticated user.
 * Disallows self-declaring is_verified_visit (SEC-06 mitigation).
 */
router.post('/', requireAuth, async (req, res, next) => {
  const {
    destination_id,
    rating,
    title = '',
    content,
    visit_month = '',
    traveller_type = 'Solo'
  } = req.body;

  if (!destination_id || typeof destination_id !== 'string' || destination_id.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destination_id is required.'
    });
  }

  const numRating = Number(rating);
  if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
    return res.status(400).json({
      success: false,
      message: 'Rating must be an integer between 1 and 5.'
    });
  }

  if (!content || typeof content !== 'string' || content.trim().length < 5) {
    return res.status(400).json({
      success: false,
      message: 'Review content is required and must be at least 5 characters long.'
    });
  }

  if (traveller_type && !ALLOWED_TRAVELLER_TYPES.includes(traveller_type)) {
    return res.status(400).json({
      success: false,
      message: `Invalid traveller_type. Allowed options: ${ALLOWED_TRAVELLER_TYPES.join(', ')}`
    });
  }

  try {
    const payload = {
      user_id: req.user.id,
      destination_id: destination_id.trim().toLowerCase(),
      rating: numRating,
      title: typeof title === 'string' ? title.trim() : '',
      content: content.trim(),
      visit_month: typeof visit_month === 'string' ? visit_month.trim() : '',
      traveller_type: traveller_type || 'Solo',
      is_verified_visit: false // Strictly false; users cannot self-verify
    };

    const { data, error } = await req.supabase
      .from('reviews')
      .insert(payload)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'You have already reviewed this destination. Please update your existing review.'
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Failed to submit review.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully.',
      data
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/reviews/:id
 * Updates an existing review belonging to the authenticated user.
 */
router.put('/:id', requireAuth, async (req, res, next) => {
  const { id } = req.params;

  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid review ID format. Expected standard UUID.'
    });
  }

  const updates = {};
  if (req.body.rating !== undefined) {
    const numRating = Number(req.body.rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be an integer between 1 and 5.' });
    }
    updates.rating = numRating;
  }

  if (req.body.content !== undefined) {
    if (typeof req.body.content !== 'string' || req.body.content.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Review content must be at least 5 characters.' });
    }
    updates.content = req.body.content.trim();
  }

  if (req.body.title !== undefined) {
    updates.title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
  }

  if (req.body.visit_month !== undefined) {
    updates.visit_month = typeof req.body.visit_month === 'string' ? req.body.visit_month.trim() : '';
  }

  if (req.body.traveller_type !== undefined) {
    if (!ALLOWED_TRAVELLER_TYPES.includes(req.body.traveller_type)) {
      return res.status(400).json({ success: false, message: 'Invalid traveller_type.' });
    }
    updates.traveller_type = req.body.traveller_type;
  }

  try {
    const { data, error } = await req.supabase
      .from('reviews')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: 'Review not found or update unauthorized.'
      });
    }

    res.json({
      success: true,
      message: 'Review updated successfully.',
      data
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/reviews/:id
 * Deletes a review belonging to the authenticated user.
 */
router.delete('/:id', requireAuth, async (req, res, next) => {
  const { id } = req.params;

  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid review ID format. Expected standard UUID.'
    });
  }

  try {
    const { error } = await req.supabase
      .from('reviews')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete review.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    res.json({
      success: true,
      message: 'Review deleted successfully.'
    });
  } catch (err) {
    next(err);
  }
});

export default router;
