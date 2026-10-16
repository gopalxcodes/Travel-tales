/**
 * Date validation and day structure generation for TravelTales
 */

export function validateTripDates(startDateStr, endDateStr) {
  if (!startDateStr) {
    return { valid: false, error: 'Please choose a trip start date.' };
  }
  if (!endDateStr) {
    return { valid: false, error: 'Please choose a trip end date.' };
  }

  const start = new Date(startDateStr);
  const end = new Date(endDateStr);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { valid: false, error: 'Invalid date format selected.' };
  }

  // Normalize to local midnight
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (start < today) {
    return { valid: false, error: 'Trip start date cannot be in the past.' };
  }

  if (end < start) {
    return { valid: false, error: 'Trip end date cannot be earlier than start date.' };
  }

  const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  if (diffDays > 30) {
    return { valid: false, error: `Maximum trip duration is 30 days (selected ${diffDays} days).` };
  }

  return { valid: true, daysCount: diffDays };
}

export function generateDaysFromDates(startDateStr, endDateStr) {
  const validation = validateTripDates(startDateStr, endDateStr);
  if (!validation.valid) {
    return [];
  }

  const days = [];
  const [startY, startM, startD] = startDateStr.split('-').map(Number);
  const start = new Date(startY, startM - 1, startD);

  for (let i = 0; i < validation.daysCount; i++) {
    const current = new Date(start);
    current.setDate(start.getDate() + i);
    
    const y = current.getFullYear();
    const m = String(current.getMonth() + 1).padStart(2, '0');
    const d = String(current.getDate()).padStart(2, '0');
    const dateIso = `${y}-${m}-${d}`;

    const displayDate = current.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });

    days.push({
      dayNumber: i + 1,
      date: dateIso,
      displayDate,
      activities: []
    });
  }

  return days;
}

export function getTodayDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDefaultTripDates(daysAhead = 7, durationDays = 3) {
  const start = new Date();
  start.setDate(start.getDate() + daysAhead);
  const end = new Date(start);
  end.setDate(start.getDate() + (durationDays - 1));

  const format = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  return {
    startDate: format(start),
    endDate: format(end)
  };
}
