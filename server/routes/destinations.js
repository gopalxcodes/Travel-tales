import { Router } from 'express';
import { getSupabaseClient, isSupabaseConfigured } from '../config/supabase.js';

const router = Router();

/**
 * GET /api/destinations
 * Fetches published destinations with optional search and category filters.
 * Read-only public catalog.
 */
router.get('/', async (req, res, next) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Database service is not configured. Please configure server/.env.'
    });
  }

  const { state, budget_tier, search, limit = 50, offset = 0 } = req.query;

  try {
    const supabase = getSupabaseClient();
    let query = supabase
      .from('destinations')
      .select('id, name, state, tagline, description, categories, image_url, lat, lng, recommended_duration_days, budget_tier, estimated_daily_budget_inr, best_time_to_visit, how_to_reach, local_food, travel_tips, child_friendly_score, senior_friendly_score, default_intensity, accessibility_summary, suitable_for_children_under_5, interest_tags, attractions, price_disclaimer, is_published')
      .eq('is_published', true)
      .order('name', { ascending: true })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (state) {
      query = query.ilike('state', `%${state}%`);
    }

    if (budget_tier && ['Budget', 'Moderate', 'Luxury'].includes(budget_tier)) {
      query = query.eq('budget_tier', budget_tier);
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,state.ilike.%${search}%,description.ilike.%${search}%`);
    }

    const { data, error, count } = await query;

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch destinations from database.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    res.json({
      success: true,
      data: data || [],
      count: data?.length || 0,
      totalCount: count ?? undefined
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/destinations/:id
 * Fetches a single destination by its ID (slug) with complete attraction schedule data.
 */
router.get('/:id', async (req, res, next) => {
  if (!isSupabaseConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Database service is not configured. Please configure server/.env.'
    });
  }

  const { id } = req.params;
  if (!id || typeof id !== 'string' || id.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid destination ID parameter.'
    });
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('destinations')
      .select('*')
      .eq('id', id.trim().toLowerCase())
      .eq('is_published', true)
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: `Destination with ID "${id}" was not found.`
      });
    }

    res.json({
      success: true,
      data
    });
  } catch (err) {
    next(err);
  }
});

export default router;
