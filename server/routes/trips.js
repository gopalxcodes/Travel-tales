import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// UUID format validation regex
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
// Date format validation regex (YYYY-MM-DD)
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * GET /api/trips
 * Fetches all saved trips for the authenticated user.
 */
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await req.supabase
      .from('trips')
      .select('*, itinerary_activities(*)')
      .order('updated_at', { ascending: false });

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch trips.',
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
 * GET /api/trips/:id
 * Fetches a single trip with its associated itinerary activities.
 */
router.get('/:id', requireAuth, async (req, res, next) => {
  const { id } = req.params;

  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid trip ID format. Expected standard UUID.'
    });
  }

  try {
    // 1. Fetch trip (RLS ensures user owns the trip)
    const { data: trip, error: tripError } = await req.supabase
      .from('trips')
      .select('*')
      .eq('id', id)
      .single();

    if (tripError || !trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found or access denied.'
      });
    }

    // 2. Fetch associated itinerary activities
    const { data: activities, error: actError } = await req.supabase
      .from('itinerary_activities')
      .select('*')
      .eq('trip_id', id)
      .order('day_number', { ascending: true })
      .order('activity_order', { ascending: true });

    if (actError) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch itinerary activities for trip.',
        error: process.env.NODE_ENV === 'development' ? actError.message : undefined
      });
    }

    res.json({
      success: true,
      data: {
        ...trip,
        activities: activities || []
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/trips
 * Creates a new trip plan for the authenticated user.
 */
router.post('/', requireAuth, async (req, res, next) => {
  const {
    name,
    start_date,
    end_date,
    travellers = 1,
    traveller_names = [],
    destination_ids = [],
    checklist = [],
    notes = '',
    expenses = [],
    status = 'planned'
  } = req.body;

  // Validation
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Trip name is required and cannot be empty.'
    });
  }

  if (!start_date || !DATE_REGEX.test(start_date)) {
    return res.status(400).json({
      success: false,
      message: 'Valid start_date in YYYY-MM-DD format is required.'
    });
  }

  if (!end_date || !DATE_REGEX.test(end_date)) {
    return res.status(400).json({
      success: false,
      message: 'Valid end_date in YYYY-MM-DD format is required.'
    });
  }

  if (end_date < start_date) {
    return res.status(400).json({
      success: false,
      message: 'end_date must be on or after start_date.'
    });
  }

  const validStatuses = ['draft', 'planned', 'active', 'completed', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid trip status. Allowed values: ${validStatuses.join(', ')}`
    });
  }

  try {
    const tripPayload = {
      user_id: req.user.id,
      name: name.trim(),
      start_date,
      end_date,
      travellers: Math.max(1, Number(travellers) || 1),
      traveller_names: Array.isArray(traveller_names) ? traveller_names : [],
      destination_ids: Array.isArray(destination_ids) ? destination_ids : [],
      checklist: Array.isArray(checklist) ? checklist : [],
      notes: typeof notes === 'string' ? notes : '',
      expenses: Array.isArray(expenses) ? expenses : [],
      status,
      is_public: false
    };

    const { data, error } = await req.supabase
      .from('trips')
      .insert(tripPayload)
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create trip record in database.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    let createdActivities = [];
    if (Array.isArray(req.body.activities) && req.body.activities.length > 0) {
      const activitiesPayload = req.body.activities.map((act, index) => ({
        trip_id: data.id,
        user_id: req.user.id,
        day_number: Math.max(1, Number(act.day_number || act.dayNumber) || 1),
        activity_order: Math.max(0, Number(act.activity_order ?? act.activityOrder ?? index) || 0),
        title: (act.title || 'Sightseeing').trim(),
        start_time: typeof (act.start_time || act.startTime) === 'string' ? (act.start_time || act.startTime) : '09:00',
        duration_minutes: Math.max(0, Number(act.duration_minutes || act.durationMinutes) || 60),
        cost_inr: Math.max(0, Number(act.cost_inr || act.costINR) || 0),
        category: act.category || 'Sightseeing',
        destination_id: act.destination_id || act.destinationId || null,
        destination_name: act.destination_name || act.destinationName || '',
        lat: typeof act.lat === 'number' ? act.lat : null,
        lng: typeof act.lng === 'number' ? act.lng : null,
        notes: typeof act.notes === 'string' ? act.notes : ''
      }));

      const { data: acts } = await req.supabase
        .from('itinerary_activities')
        .insert(activitiesPayload)
        .select();

      if (acts) {
        createdActivities = acts;
      }
    }

    res.status(201).json({
      success: true,
      message: 'Trip created successfully.',
      data: {
        ...data,
        itinerary_activities: createdActivities
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/trips/:id
 * Updates an existing trip plan belonging to the authenticated user.
 */
router.put('/:id', requireAuth, async (req, res, next) => {
  const { id } = req.params;

  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid trip ID format. Expected standard UUID.'
    });
  }

  const updates = {};
  const allowedFields = [
    'name', 'start_date', 'end_date', 'travellers', 'traveller_names',
    'destination_ids', 'checklist', 'notes', 'expenses', 'status'
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  // Validate fields if provided
  if (updates.name !== undefined) {
    if (typeof updates.name !== 'string' || updates.name.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Trip name cannot be empty.' });
    }
    updates.name = updates.name.trim();
  }

  if (updates.start_date !== undefined && !DATE_REGEX.test(updates.start_date)) {
    return res.status(400).json({ success: false, message: 'start_date must be in YYYY-MM-DD format.' });
  }

  if (updates.end_date !== undefined && !DATE_REGEX.test(updates.end_date)) {
    return res.status(400).json({ success: false, message: 'end_date must be in YYYY-MM-DD format.' });
  }

  if (updates.start_date && updates.end_date && updates.end_date < updates.start_date) {
    return res.status(400).json({ success: false, message: 'end_date must be on or after start_date.' });
  }

  if (updates.status !== undefined) {
    const validStatuses = ['draft', 'planned', 'active', 'completed', 'cancelled'];
    if (!validStatuses.includes(updates.status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${validStatuses.join(', ')}`
      });
    }
  }

  try {
    const { data, error } = await req.supabase
      .from('trips')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found or update unauthorized.'
      });
    }

    if (Array.isArray(req.body.activities)) {
      await req.supabase
        .from('itinerary_activities')
        .delete()
        .eq('trip_id', id);

      if (req.body.activities.length > 0) {
        const activitiesPayload = req.body.activities.map((act, index) => ({
          trip_id: id,
          user_id: req.user.id,
          day_number: Math.max(1, Number(act.day_number || act.dayNumber) || 1),
          activity_order: Math.max(0, Number(act.activity_order ?? act.activityOrder ?? index) || 0),
          title: (act.title || 'Sightseeing').trim(),
          start_time: typeof (act.start_time || act.startTime) === 'string' ? (act.start_time || act.startTime) : '09:00',
          duration_minutes: Math.max(0, Number(act.duration_minutes || act.durationMinutes) || 60),
          cost_inr: Math.max(0, Number(act.cost_inr || act.costINR) || 0),
          category: act.category || 'Sightseeing',
          destination_id: act.destination_id || act.destinationId || null,
          destination_name: act.destination_name || act.destinationName || '',
          lat: typeof act.lat === 'number' ? act.lat : null,
          lng: typeof act.lng === 'number' ? act.lng : null,
          notes: typeof act.notes === 'string' ? act.notes : ''
        }));
        await req.supabase.from('itinerary_activities').insert(activitiesPayload);
      }
    }

    res.json({
      success: true,
      message: 'Trip updated successfully.',
      data
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/trips/:id
 * Deletes a trip plan and its associated activities.
 */
router.delete('/:id', requireAuth, async (req, res, next) => {
  const { id } = req.params;

  if (!UUID_REGEX.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid trip ID format. Expected standard UUID.'
    });
  }

  try {
    const { error } = await req.supabase
      .from('trips')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete trip.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    res.json({
      success: true,
      message: 'Trip and associated activities deleted successfully.'
    });
  } catch (err) {
    next(err);
  }
});

export default router;
