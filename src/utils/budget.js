/**
 * Pure calculation logic for Trip Budget Calculator
 * Provides clear assumptions, category breakdowns, per-person costs.
 */

export function calculateTripBudget({
  destinations = [],
  daysCount = 1,
  travellers = 2,
  activities = [],
  customExtras = 0,
  accommodationTier = 'standard' // 'budget', 'standard', 'luxury'
}) {
  const safeTravellers = Math.max(1, parseInt(travellers, 10) || 1);
  const safeDays = Math.max(1, parseInt(daysCount, 10) || 1);
  const nights = Math.max(1, safeDays - 1 || 1); // standard hotel nights
  const roomsNeeded = Math.ceil(safeTravellers / 2); // 2 adults per standard room assumption

  // Calculate baseline averages from selected destinations
  let baseDailyAccom = 2500;
  let baseDailyFood = 800;
  let baseDailyTransport = 500;

  if (destinations.length > 0) {
    const totalDaily = destinations.reduce(
      (acc, dest) => {
        const est = dest.estimatedDailyBudgetINR || {};
        return {
          accom: acc.accom + (est.accommodation || 2500),
          food: acc.food + (est.food || 800),
          transport: acc.transport + (est.transport || 500)
        };
      },
      { accom: 0, food: 0, transport: 0 }
    );

    baseDailyAccom = Math.round(totalDaily.accom / destinations.length);
    baseDailyFood = Math.round(totalDaily.food / destinations.length);
    baseDailyTransport = Math.round(totalDaily.transport / destinations.length);
  }

  // Tier multiplier
  let tierMultiplier = 1.0;
  if (accommodationTier === 'budget') tierMultiplier = 0.7;
  if (accommodationTier === 'luxury') tierMultiplier = 1.8;

  const roomRatePerNight = Math.round(baseDailyAccom * tierMultiplier);
  const totalAccommodation = roomRatePerNight * roomsNeeded * nights;

  // Food is per person per day
  const totalFood = baseDailyFood * safeTravellers * safeDays;

  // Local transport is assumed per group per day
  const totalTransport = baseDailyTransport * safeDays;

  // Tickets summed up from scheduled activities
  const totalTickets = activities.reduce((sum, act) => {
    const cost = parseFloat(act.costINR) || 0;
    // If ticket is marked per-person, multiply; otherwise flat group cost
    const isPerPerson = act.isPerPerson !== false;
    return sum + (isPerPerson ? cost * safeTravellers : cost);
  }, 0);

  const safeExtras = Math.max(0, parseFloat(customExtras) || 0);

  const grandTotal = Math.round(
    totalAccommodation + totalFood + totalTransport + totalTickets + safeExtras
  );

  const perPersonTotal = Math.round(grandTotal / safeTravellers);

  return {
    grandTotal,
    perPersonTotal,
    roomsNeeded,
    nights,
    safeDays,
    safeTravellers,
    categories: {
      accommodation: {
        label: 'Accommodation',
        amount: totalAccommodation,
        note: `${roomsNeeded} room${roomsNeeded > 1 ? 's' : ''} for ${nights} night${nights > 1 ? 's' : ''} (~₹${roomRatePerNight}/room/night)`
      },
      food: {
        label: 'Food & Dining',
        amount: totalFood,
        note: `~₹${baseDailyFood}/day per traveller for ${safeDays} days`
      },
      transport: {
        label: 'Local Transport',
        amount: totalTransport,
        note: `Cab / auto / transit (~₹${baseDailyTransport}/day group)`
      },
      tickets: {
        label: 'Entry Tickets & Activities',
        amount: totalTickets,
        note: `Summed from ${activities.length} scheduled activit${activities.length === 1 ? 'y' : 'ies'}`
      },
      extras: {
        label: 'Custom Extras / Shopping',
        amount: safeExtras,
        note: 'Buffer for souvenirs, donations, emergency'
      }
    }
  };
}
