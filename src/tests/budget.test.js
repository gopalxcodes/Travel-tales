import { describe, it, expect } from 'vitest';
import { calculateTripBudget } from '../utils/budget.js';

describe('Trip Budget Calculator', () => {
  it('calculates rooms needed based on travellers count (2 adults per room)', () => {
    const budget1 = calculateTripBudget({ travellers: 1, daysCount: 3 });
    expect(budget1.roomsNeeded).toBe(1);

    const budget2 = calculateTripBudget({ travellers: 2, daysCount: 3 });
    expect(budget2.roomsNeeded).toBe(1);

    const budget3 = calculateTripBudget({ travellers: 5, daysCount: 3 });
    expect(budget3.roomsNeeded).toBe(3); // ceil(5 / 2) = 3
  });

  it('calculates nights correctly as daysCount - 1 (min 1)', () => {
    const budget = calculateTripBudget({ travellers: 2, daysCount: 4 });
    expect(budget.nights).toBe(3);
  });

  it('sums activity costs into tickets category', () => {
    const activities = [
      { id: '1', title: 'Museum', costINR: 200, isPerPerson: true },
      { id: '2', title: 'Fort', costINR: 300, isPerPerson: true }
    ];
    // 2 travellers * (200 + 300) = 1000
    const budget = calculateTripBudget({ travellers: 2, daysCount: 2, activities });
    expect(budget.categories.tickets.amount).toBe(1000);
  });

  it('adjusts accommodation cost based on selected tier', () => {
    const std = calculateTripBudget({ travellers: 2, daysCount: 3, accommodationTier: 'standard' });
    const lux = calculateTripBudget({ travellers: 2, daysCount: 3, accommodationTier: 'luxury' });
    const bud = calculateTripBudget({ travellers: 2, daysCount: 3, accommodationTier: 'budget' });

    expect(lux.categories.accommodation.amount).toBeGreaterThan(std.categories.accommodation.amount);
    expect(bud.categories.accommodation.amount).toBeLessThan(std.categories.accommodation.amount);
  });

  it('divides grand total evenly into perPersonTotal', () => {
    const budget = calculateTripBudget({ travellers: 4, daysCount: 3 });
    expect(budget.perPersonTotal).toBe(Math.round(budget.grandTotal / 4));
  });
});
