import { describe, it, expect } from 'vitest';
import { scoreFamilyRecommendations } from '../utils/familyRecommend.js';

describe('Family-Friendly Recommendation Engine (Feature 12)', () => {
  const sampleDestinations = [
    {
      id: 'dest-peace',
      name: 'Peaceful Gardens',
      childFriendlyScore: 5,
      seniorFriendlyScore: 5,
      defaultIntensity: 'relaxed',
      suitableForChildrenUnder5: true,
      accessibilitySummary: 'Level ramps and wheelchair accessible paths throughout',
      interestTags: ['nature', 'peaceful'],
      budgetTier: 'Budget',
      attractions: [
        { id: 'a1', name: 'Flower Conservatory', childFriendlyScore: 5, intensity: 'low', walkingLevel: 'minimal' }
      ]
    },
    {
      id: 'dest-extreme',
      name: 'Extreme Rapids Gorge',
      childFriendlyScore: 1,
      seniorFriendlyScore: 1,
      defaultIntensity: 'active',
      suitableForChildrenUnder5: false,
      accessibilitySummary: 'Steep rugged boulders and rapids',
      interestTags: ['adventure'],
      budgetTier: 'Premium',
      attractions: [
        { id: 'a2', name: 'White Water Rapids', childFriendlyScore: 1, intensity: 'high', walkingLevel: 'extensive' }
      ]
    }
  ];

  it('hard excludes dangerous active destinations when toddlers (<5 yrs) are travelling', () => {
    const prefs = {
      hasChildren: true,
      childAgeBands: ['under5'],
      intensity: 'relaxed'
    };

    const res = scoreFamilyRecommendations(sampleDestinations, prefs);
    const extremeExclusion = res.exclusions.find((e) => e.id === 'dest-extreme');
    expect(extremeExclusion).toBeDefined();
    expect(extremeExclusion.reason).toContain('toddler safety');

    // Peaceful Gardens should be recommended
    const peacefulRec = res.recommendations.find((r) => r.destination.id === 'dest-peace');
    expect(peacefulRec).toBeDefined();
    expect(peacefulRec.matchScore).toBeGreaterThan(60);
  });

  it('boosts senior-friendly destinations when seniors are in the group', () => {
    const prefs = {
      hasChildren: false,
      hasSeniors: true,
      accessibility: ['stepFree']
    };

    const res = scoreFamilyRecommendations(sampleDestinations, prefs);
    const peacefulRec = res.recommendations.find((r) => r.destination.id === 'dest-peace');
    expect(peacefulRec.matchedReasons.some((r) => r.includes('Senior-friendly'))).toBe(true);
  });

  it('provides transparent "why suggested" reasons and matched rules', () => {
    const prefs = {
      hasChildren: true,
      interests: ['nature']
    };

    const res = scoreFamilyRecommendations(sampleDestinations, prefs);
    expect(res.rulesApplied.length).toBeGreaterThan(0);
    const rec = res.recommendations[0];
    expect(rec.matchedReasons.length).toBeGreaterThan(0);
  });
});
