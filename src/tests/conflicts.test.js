import { describe, it, expect } from 'vitest';
import {
  timeToMinutes,
  minutesToTime,
  calculateHaversineDistanceKm,
  detectItineraryConflicts
} from '../utils/conflicts.js';

describe('Itinerary Conflict Checker (Feature 11)', () => {
  it('converts time strings and minutes correctly', () => {
    expect(timeToMinutes('09:30')).toBe(570);
    expect(timeToMinutes('00:00')).toBe(0);
    expect(timeToMinutes('23:59')).toBe(1439);
    expect(timeToMinutes('invalid')).toBe(null);

    expect(minutesToTime(570)).toBe('09:30');
    expect(minutesToTime(0)).toBe('00:00');
  });

  it('calculates Haversine distance accurately between cities', () => {
    // Delhi to Agra is ~180-200 km straight line
    const dist = calculateHaversineDistanceKm(28.6139, 77.2090, 27.1767, 78.0081);
    expect(dist).toBeGreaterThan(160);
    expect(dist).toBeLessThan(220);
  });

  it('detects overlapping activities on the same day', () => {
    const day = {
      dayNumber: 1,
      activities: [
        { id: '1', title: 'Morning Temple', startTime: '09:00', durationMinutes: 90 }, // 09:00 - 10:30
        { id: '2', title: 'Ghat Boat Ride', startTime: '10:00', durationMinutes: 60 }  // 10:00 - 11:00 (overlaps by 30 mins)
      ]
    };

    const result = detectItineraryConflicts([day]);
    expect(result.hasConflicts).toBe(true);
    expect(result.errorsCount).toBeGreaterThanOrEqual(1);

    const overlap = result.conflicts.find((c) => c.category === 'overlap');
    expect(overlap).toBeDefined();
    expect(overlap.severity).toBe('error');
    expect(overlap.message).toContain('overlaps');
  });

  it('detects duplicate identical start times', () => {
    const day = {
      dayNumber: 1,
      activities: [
        { id: '1', title: 'Museum', startTime: '10:00', durationMinutes: 60 },
        { id: '2', title: 'Art Gallery', startTime: '10:00', durationMinutes: 60 }
      ]
    };

    const result = detectItineraryConflicts([day]);
    const dup = result.conflicts.find((c) => c.id.startsWith('dup-slot'));
    expect(dup).toBeDefined();
    expect(dup.severity).toBe('error');
  });

  it('flags very early and very late activities as warnings', () => {
    const day = {
      dayNumber: 1,
      activities: [
        { id: '1', title: 'Dawn Walk', startTime: '04:30', durationMinutes: 45 },
        { id: '2', title: 'Midnight Stroll', startTime: '23:30', durationMinutes: 45 }
      ]
    };

    const result = detectItineraryConflicts([day]);
    const early = result.conflicts.find((c) => c.category === 'timing');
    expect(early).toBeDefined();
    expect(early.severity).toBe('warning');
  });

  it('flags zero or negative duration activities as errors', () => {
    const day = {
      dayNumber: 1,
      activities: [
        { id: '1', title: 'Broken Activity', startTime: '11:00', durationMinutes: 0 }
      ]
    };

    const result = detectItineraryConflicts([day]);
    const durError = result.conflicts.find((c) => c.category === 'duration');
    expect(durError).toBeDefined();
    expect(durError.severity).toBe('error');
  });

  it('passes a realistic, non-overlapping itinerary without errors', () => {
    const day = {
      dayNumber: 1,
      activities: [
        { id: '1', title: 'Morning Darshan', startTime: '09:00', durationMinutes: 90 },
        { id: '2', title: 'Lunch & Rest', startTime: '12:00', durationMinutes: 60 },
        { id: '3', title: 'Evening Aarti', startTime: '18:00', durationMinutes: 60 }
      ]
    };

    const result = detectItineraryConflicts([day]);
    expect(result.errorsCount).toBe(0);
    expect(result.warningsCount).toBe(0);
    expect(result.hasConflicts).toBe(false);
  });
});
