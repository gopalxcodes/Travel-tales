/**
 * Transparent Rule-Based Family & Group Recommendation Engine (Feature 12)
 * Pure deterministic scoring based on data/familyRules.js
 * No AI service required or claimed.
 */

import { FAMILY_RULES_CONFIG } from '../data/familyRules.js';

export function scoreFamilyRecommendations(destinations = [], preferences = {}) {
  const {
    hasChildren = false,
    childAgeBands = [], // 'under5', '5to12', '13to17'
    hasSeniors = false,
    intensity = 'moderate', // 'relaxed', 'moderate', 'active'
    interests = [], // ['spiritual', 'culture and history', 'nature', 'adventure', 'food', 'photography']
    accessibility = [], // 'stepFree', 'limitedWalking', 'wheelchairFriendly'
    budgetTier = null
  } = preferences;

  const results = [];
  const exclusions = [];

  const isUnder5 = hasChildren && childAgeBands.includes('under5');

  destinations.forEach((dest) => {
    let score = 50; // Base score
    const matchedReasons = [];
    const caveats = [];

    // Check Hard Exclusion: e.g. under5 in high intensity only destinations
    if (isUnder5 && dest.suitableForChildrenUnder5 === false && dest.defaultIntensity === 'active') {
      exclusions.push({
        id: dest.id,
        name: dest.name,
        type: 'destination',
        reason: 'Excluded for toddler safety: rugged high-intensity terrain not suitable for children under 5 years.'
      });
      return;
    }

    // Children Scoring
    if (hasChildren) {
      const childScore = dest.childFriendlyScore || 3;
      if (childScore >= 4) {
        score += 15;
        matchedReasons.push(`High family rating (${childScore}/5) with child-friendly sights & parks.`);
      } else if (childScore <= 2) {
        score -= 10;
        caveats.push('Crowded or hilly lanes may require extra vigilance with children.');
      }
    }

    // Seniors Scoring
    if (hasSeniors) {
      const seniorScore = dest.seniorFriendlyScore || 3;
      if (seniorScore >= 4) {
        score += 15;
        matchedReasons.push(`Senior-friendly environment (${seniorScore}/5) with resting spots and assistance.`);
      } else if (seniorScore <= 2) {
        score -= 10;
        caveats.push('Significant walking or steep ghat stairs may challenge senior travellers.');
      }
    }

    // Intensity Matching
    if (intensity === 'relaxed') {
      if (dest.defaultIntensity === 'relaxed') {
        score += 15;
        matchedReasons.push('Naturally tranquil pace suited for leisurely, unhurried exploration.');
      } else if (dest.defaultIntensity === 'active') {
        score -= 15;
        caveats.push('Active itinerary with brisk movement; pacing adjustments recommended.');
      }
    } else if (intensity === 'active') {
      if (dest.defaultIntensity === 'active') {
        score += 15;
        matchedReasons.push('Rich in outdoor excitement, adventures, and vibrant exploration.');
      }
    }

    // Accessibility Needs
    if (accessibility.length > 0) {
      if (dest.accessibilitySummary && dest.accessibilitySummary.toLowerCase().includes('wheelchair')) {
        score += 10;
        matchedReasons.push('Verified wheelchair & accessible corridor support at major attractions.');
      } else if (dest.accessibilitySummary && dest.accessibilitySummary.toLowerCase().includes('steep')) {
        caveats.push('Some heritage sections have uneven cobblestones or stairs.');
      }
    }

    // Interests Matching
    const destInterests = dest.interestTags || [];
    let matchedInterestCount = 0;
    interests.forEach((userInt) => {
      if (destInterests.includes(userInt.toLowerCase())) {
        matchedInterestCount++;
      }
    });

    if (matchedInterestCount > 0) {
      const bonus = Math.min(20, matchedInterestCount * 7);
      score += bonus;
      matchedReasons.push(`Matches ${matchedInterestCount} of your selected interest areas (${interests.slice(0, 3).join(', ')}).`);
    }

    // Budget Tier Alignment
    if (budgetTier && dest.budgetTier) {
      if (budgetTier.toLowerCase() === dest.budgetTier.toLowerCase()) {
        score += 10;
        matchedReasons.push(`Aligns with your ${budgetTier} budget tier preference.`);
      }
    }

    // Score clamp between 10 and 99
    const finalScore = Math.min(99, Math.max(15, score));

    // Score attractions for this destination
    const scoredAttractions = (dest.attractions || [])
      .map((attr) => {
        let attrScore = 60;
        const attrReasons = [];
        let isExcluded = false;
        let excludeReason = '';

        // Hard exclusions for toddlers
        if (isUnder5 && attr.intensity === 'high') {
          isExcluded = true;
          excludeReason = 'High physical intensity activity excluded for children under 5.';
        }

        if (hasSeniors && attr.walkingLevel === 'extensive' && accessibility.includes('limitedWalking')) {
          attrScore -= 20;
        }

        if (attr.childFriendlyScore >= 4 && hasChildren) {
          attrScore += 15;
          attrReasons.push('Loved by kids');
        }

        if (attr.walkingLevel === 'minimal') {
          attrScore += 10;
          attrReasons.push('Easy walking');
        }

        // Match interests
        const attrInterests = attr.interestTags || [];
        interests.forEach((intTag) => {
          if (attrInterests.includes(intTag.toLowerCase())) {
            attrScore += 5;
          }
        });

        return {
          ...attr,
          matchScore: Math.min(99, Math.max(20, attrScore)),
          isExcluded,
          excludeReason,
          reasons: attrReasons
        };
      })
      .filter((a) => !a.isExcluded)
      .sort((a, b) => b.matchScore - a.matchScore);

    results.push({
      destination: dest,
      matchScore: finalScore,
      matchedReasons,
      caveats,
      recommendedAttractions: scoredAttractions
    });
  });

  // Sort destinations descending by score
  results.sort((a, b) => b.matchScore - a.matchScore);

  return {
    recommendations: results,
    exclusions,
    rulesApplied: FAMILY_RULES_CONFIG.descriptions
  };
}
