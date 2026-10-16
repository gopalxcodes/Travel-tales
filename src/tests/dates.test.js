import { describe, it, expect } from 'vitest';
import { validateTripDates, generateDaysFromDates } from '../utils/dates.js';

describe('Trip Dates Validator & Days Generator', () => {
  it('rejects empty start or end dates', () => {
    expect(validateTripDates('', '2026-11-01').valid).toBe(false);
    expect(validateTripDates('2026-11-01', '').valid).toBe(false);
  });

  it('rejects end dates that precede start dates', () => {
    const res = validateTripDates('2026-11-05', '2026-11-02');
    expect(res.valid).toBe(false);
    expect(res.error).toContain('earlier than start');
  });

  it('rejects past dates', () => {
    const res = validateTripDates('2020-01-01', '2020-01-05');
    expect(res.valid).toBe(false);
    expect(res.error).toContain('cannot be in the past');
  });

  it('caps trip length at 30 days', () => {
    const res = validateTripDates('2026-11-01', '2026-12-15');
    expect(res.valid).toBe(false);
    expect(res.error).toContain('Maximum trip duration is 30 days');
  });

  it('generates correct day structures for valid dates', () => {
    // 3 days
    const days = generateDaysFromDates('2026-11-10', '2026-11-12');
    expect(days.length).toBe(3);
    expect(days[0].dayNumber).toBe(1);
    expect(days[0].date).toBe('2026-11-10');
    expect(days[2].dayNumber).toBe(3);
    expect(days[2].date).toBe('2026-11-12');
  });
});
