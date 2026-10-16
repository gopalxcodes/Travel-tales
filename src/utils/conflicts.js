/**
 * Itinerary Conflict Checker Engine (Feature 11)
 * Detects time overlaps, schedule overload, travel-time gaps, and inter-city jumps.
 */

// Helper: Haversine distance in kilometers
export function calculateHaversineDistanceKm(lat1, lon1, lat2, lon2) {
  if (
    lat1 === undefined || lon1 === undefined ||
    lat2 === undefined || lon2 === undefined ||
    lat1 === null || lon1 === null ||
    lat2 === null || lon2 === null
  ) {
    return null;
  }

  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

// Convert "HH:MM" string to minutes from midnight
export function timeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const parts = timeStr.split(':');
  if (parts.length < 2) return null;
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

// Convert minutes from midnight back to "HH:MM"
export function minutesToTime(mins) {
  if (mins === null || isNaN(mins)) return '00:00';
  const normalized = Math.max(0, Math.min(24 * 60 - 1, mins));
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Main Conflict Detection Function
 * @param {Array} days Array of day objects with activities
 * @param {Object} options Configuration thresholds
 */
export function detectItineraryConflicts(days = [], options = {}) {
  const maxDailyActivityHours = options.maxDailyActivityHours || 10;
  const maxConsecutiveHoursWithoutBreak = options.maxConsecutiveHoursWithoutBreak || 5;
  const assumedCitySpeedKmh = 25; // Indian city traffic estimate

  const conflicts = [];

  days.forEach((day) => {
    const dayNum = day.dayNumber;
    const rawActivities = day.activities || [];

    // Filter valid activities that have startTime
    const activities = rawActivities.map((act) => {
      const startMin = timeToMinutes(act.startTime);
      const durationMin = parseInt(act.durationMinutes, 10) || 0;
      const endMin = startMin !== null ? startMin + durationMin : null;
      return {
        ...act,
        startMin,
        endMin,
        durationMin
      };
    });

    let totalDayActivityMinutes = 0;

    // Check individual activities
    activities.forEach((act) => {
      // 1. Zero or negative duration
      if (act.durationMin <= 0) {
        conflicts.push({
          id: `zero-dur-${dayNum}-${act.id}`,
          dayNumber: dayNum,
          activityId: act.id,
          activityTitle: act.title,
          severity: 'error',
          category: 'duration',
          message: `"${act.title}" has zero or missing duration.`,
          suggestion: 'Set a realistic duration (e.g. 60 or 90 mins).',
          quickFix: { action: 'setDuration', minutes: 60 }
        });
      }

      totalDayActivityMinutes += act.durationMin;

      // 2. Early morning or late night
      if (act.startMin !== null) {
        if (act.startMin < 300) { // before 05:00
          conflicts.push({
            id: `early-${dayNum}-${act.id}`,
            dayNumber: dayNum,
            activityId: act.id,
            activityTitle: act.title,
            severity: 'warning',
            category: 'timing',
            message: `"${act.title}" starts very early at ${act.startTime} (before 5:00 AM).`,
            suggestion: 'Consider shifting start time to 06:00 AM or later for rest.',
            quickFix: { action: 'shiftTime', newTime: '06:00' }
          });
        }

        if (act.endMin !== null && act.endMin > 1380) { // after 23:00
          conflicts.push({
            id: `late-${dayNum}-${act.id}`,
            dayNumber: dayNum,
            activityId: act.id,
            activityTitle: act.title,
            severity: 'warning',
            category: 'timing',
            message: `"${act.title}" extends past 11:00 PM (ends at ${minutesToTime(act.endMin)}).`,
            suggestion: 'Wind down earlier for travel rest.',
            quickFix: { action: 'shiftTime', newTime: '20:00' }
          });
        }
      }
    });

    // 3. Excessive daily hours
    if (totalDayActivityMinutes > maxDailyActivityHours * 60) {
      const totalHours = (totalDayActivityMinutes / 60).toFixed(1);
      conflicts.push({
        id: `overload-day-${dayNum}`,
        dayNumber: dayNum,
        severity: 'warning',
        category: 'schedule',
        message: `Day ${dayNum} has ${totalHours} hours of activities (exceeds recommended ${maxDailyActivityHours} hrs).`,
        suggestion: 'Consider moving some activities to another day to avoid traveller fatigue.',
        quickFix: null
      });
    }

    // Check long stretch without rest break (> maxConsecutiveHoursWithoutBreak)
    if (totalDayActivityMinutes >= maxConsecutiveHoursWithoutBreak * 60 && activities.length >= 4) {
      conflicts.push({
        id: `break-day-${dayNum}`,
        dayNumber: dayNum,
        severity: 'info',
        category: 'schedule',
        message: `Packed day: Over ${maxConsecutiveHoursWithoutBreak} hours of active sightseeing. Ensure you schedule a dedicated lunch or rest break.`,
        suggestion: 'Add a 60 min rest or meal activity between morning and evening.',
        quickFix: null
      });
    }

    // Sort timed activities chronologically
    const timed = activities
      .filter((a) => a.startMin !== null && a.endMin !== null)
      .sort((a, b) => a.startMin - b.startMin);

    // Pairwise checks for overlaps, duplicate slots, and travel gaps
    for (let i = 0; i < timed.length; i++) {
      for (let j = i + 1; j < timed.length; j++) {
        const actA = timed[i];
        const actB = timed[j];

        // Duplicate identical start time
        if (actA.startMin === actB.startMin) {
          conflicts.push({
            id: `dup-slot-${dayNum}-${actA.id}-${actB.id}`,
            dayNumber: dayNum,
            activityId: actB.id,
            severity: 'error',
            category: 'overlap',
            message: `"${actA.title}" and "${actB.title}" are scheduled at the exact same start time (${actA.startTime}).`,
            suggestion: `Shift "${actB.title}" after "${actA.title}" ends at ${minutesToTime(actA.endMin)}.`,
            quickFix: { action: 'shiftTime', newTime: minutesToTime(actA.endMin) }
          });
        }
        // Time Overlap
        else if (actA.endMin > actB.startMin) {
          const overlapMins = actA.endMin - actB.startMin;
          conflicts.push({
            id: `overlap-${dayNum}-${actA.id}-${actB.id}`,
            dayNumber: dayNum,
            activityId: actB.id,
            severity: 'error',
            category: 'overlap',
            message: `"${actA.title}" (${actA.startTime} - ${minutesToTime(actA.endMin)}) overlaps with "${actB.title}" (${actB.startTime} - ${minutesToTime(actB.endMin)}) by ${overlapMins} mins.`,
            suggestion: `Shift "${actB.title}" to ${minutesToTime(actA.endMin)} or shorten "${actA.title}".`,
            quickFix: { action: 'shiftTime', newTime: minutesToTime(actA.endMin) }
          });
        }
      }
    }

    // Check consecutive activities for travel-time and inter-city jumps
    for (let i = 0; i < timed.length - 1; i++) {
      const current = timed[i];
      const next = timed[i + 1];

      // Gap between current end and next start
      const gapMins = next.startMin - current.endMin;

      // Inter-city destination jump on same day
      if (
        current.destinationId &&
        next.destinationId &&
        current.destinationId !== next.destinationId
      ) {
        if (gapMins < 90) { // less than 1.5 hour buffer between cities
          conflicts.push({
            id: `city-jump-${dayNum}-${current.id}-${next.id}`,
            dayNumber: dayNum,
            activityId: next.id,
            severity: 'warning',
            category: 'travel',
            message: `Inter-city transit: "${current.title}" (${current.destinationName || current.destinationId}) to "${next.title}" (${next.destinationName || next.destinationId}) with only a ${gapMins} min gap.`,
            suggestion: 'Inter-city travel usually requires at least 2-3 hours. Allocate travel time or group activities by city.',
            quickFix: { action: 'shiftTime', newTime: minutesToTime(current.endMin + 120) }
          });
        }
      }

      // Check geo distance travel time if coordinates exist
      if (
        current.lat && current.lng &&
        next.lat && next.lng
      ) {
        const distKm = calculateHaversineDistanceKm(current.lat, current.lng, next.lat, next.lng);
        if (distKm !== null && distKm > 2) {
          // Estimated travel time in minutes based on 25 km/h city transit + 10 min parking/buffer
          const estTravelMins = Math.round((distKm / assumedCitySpeedKmh) * 60) + 10;

          if (gapMins < estTravelMins && gapMins >= 0) {
            conflicts.push({
              id: `travel-gap-${dayNum}-${current.id}-${next.id}`,
              dayNumber: dayNum,
              activityId: next.id,
              severity: 'warning',
              category: 'travel',
              message: `Tight transit gap: ~${distKm} km between "${current.title}" and "${next.title}". Estimated transit is ~${estTravelMins} mins, but gap is only ${gapMins} mins. (Rough estimate based on straight-line distance; real travel time may differ).`,
              suggestion: `Provide at least ${estTravelMins} mins travel buffer before starting "${next.title}".`,
              quickFix: { action: 'shiftTime', newTime: minutesToTime(current.endMin + estTravelMins) }
            });
          }
        }
      }
    }
  });

  const errorsCount = conflicts.filter((c) => c.severity === 'error').length;
  const warningsCount = conflicts.filter((c) => c.severity === 'warning').length;
  const infosCount = conflicts.filter((c) => c.severity === 'info').length;

  return {
    conflicts,
    errorsCount,
    warningsCount,
    infosCount,
    hasConflicts: conflicts.length > 0
  };
}
