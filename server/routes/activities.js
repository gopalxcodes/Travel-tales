import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * POST /api/activities
 * Adds a new activity to an existing trip.
 * Validates trip ownership at database level via RLS.
 */
router.post('/', requireAuth, async (req, res, next) => {
  const {
    trip_id,
    day_number = 1,
    activity_order = 0,
    title,
    start_time = '09:00',
    duration_minutes = 60,
    cost_inr = 0,
    category = 'Sightseeing',
    destination_id,
    destination_name = '',
    lat,
    lng,
    notes = ''
  } = req.body;

  if (!trip_id || !UUID_REGEX.test(trip_id)) {
    return res.status(400).json({
      success: false,
      message: 'Valid trip_id UUID is required.'
    });
  }

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Activity title is required and cannot be empty.'
    });
  }

  const dayNum = Number(day_number);
  if (isNaN(dayNum) || dayNum < 1) {
    return res.status(400).json({
      success: false,
      message: 'day_number must be an integer >= 1.'
    });
  }

  try {
    const payload = {
      trip_id,
      user_id: req.user.id,
      day_number: dayNum,
      activity_order: Math.max(0, Number(activity_order) || 0),
      title: title.trim(),
      start_time: typeof start_time === 'string' ? start_time : '09:00',
      duration_minutes: Math.max(0, Number(duration_minutes) || 0),
      cost_inr: Math.max(0, Number(cost_inr) || 0),
      category: typeof category === 'string' ? category : 'Sightseeing',
      destination_id: destination_id || null,
      destination_name: typeof destination_name === 'string' ? destination_name : '',
      lat: typeof lat === 'number' ? lat : null,
      lng: typeof lng === 'number' ? lng : null,
      notes: typeof notes === 'string' ? notes : ''
    };

    const { data, error } = await req.supabase
      .from('itinerary_activities')
      .insert(payload)
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create activity (verify trip ownership and constraints).',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    res.status(201).json({
      success: true,
      message: 'Activity added successfully.',
      data
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/activities/:id
 * Updates an itinerary activity.
 */
router.put('/:id', requireAuth, async (req, res, next) => {
  const { id } = req.params;

  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid activity ID format. Expected standard UUID.'
    });
  }

  const allowedFields = [
    'day_number', 'activity_order', 'title', 'start_time',
    'duration_minutes', 'cost_inr', 'category', 'destination_id',
    'destination_name', 'lat', 'lng', 'notes'
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (updates.title !== undefined) {
    if (typeof updates.title !== 'string' || updates.title.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Activity title cannot be empty.' });
    }
    updates.title = updates.title.trim();
  }

  try {
    const { data, error } = await req.supabase
      .from('itinerary_activities')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: 'Activity not found or update unauthorized.'
      });
    }

    res.json({
      success: true,
      message: 'Activity updated successfully.',
      data
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/activities/:id
 * Removes an activity from a trip.
 */
router.delete('/:id', requireAuth, async (req, res, next) => {
  const { id } = req.params;

  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid activity ID format. Expected standard UUID.'
    });
  }

  try {
    const { error } = await req.supabase
      .from('itinerary_activities')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete activity.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    res.json({
      success: true,
      message: 'Activity deleted successfully.'
    });
  } catch (err) {
    next(err);
  }
});

export default router;
