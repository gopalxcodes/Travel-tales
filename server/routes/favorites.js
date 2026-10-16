import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

/**
 * GET /api/favorites
 * Fetches all favorited destinations for the authenticated user.
 */
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('favorites')
      .select('id, destination_id, created_at, destinations(*)')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch favorites from database.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    res.json({
      success: true,
      data: data || []
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/favorites
 * Adds a destination to the authenticated user's favorites.
 */
router.post('/', requireAuth, async (req, res, next) => {
  const { destination_id } = req.body;

  if (!destination_id || typeof destination_id !== 'string' || destination_id.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destination_id is required.'
    });
  }

  try {
    const { data, error } = await req.supabase
      .from('favorites')
      .insert({
        user_id: req.user.id,
        destination_id: destination_id.trim().toLowerCase()
      })
      .select()
      .single();

    if (error) {
      // Check for unique constraint violation (already favorited)
      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Destination is already in your favorites.'
        });
      }

      return res.status(500).json({
        success: false,
        message: 'Failed to add destination to favorites.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    res.status(201).json({
      success: true,
      message: 'Destination favorited successfully.',
      data
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/favorites/:destinationId
 * Removes a destination from the authenticated user's favorites.
 */
router.delete('/:destinationId', requireAuth, async (req, res, next) => {
  const { destinationId } = req.params;

  if (!destinationId || typeof destinationId !== 'string' || destinationId.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationId parameter is required.'
    });
  }

  try {
    const { error } = await req.supabase
      .from('favorites')
      .delete()
      .eq('destination_id', destinationId.trim().toLowerCase())
      .eq('user_id', req.user.id);

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to remove favorite.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    res.json({
      success: true,
      message: 'Destination removed from favorites.'
    });
  } catch (err) {
    next(err);
  }
});

export default router;
