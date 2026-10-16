/**
 * Family-Friendly Recommendation Rules & Weights
 * Transparent, deterministic, rule-based scoring engine for TravelTales (No AI API).
 */

export const FAMILY_RULES_CONFIG = {
  // Base weights for scoring calculation
  weights: {
    childFriendly: 25,
    seniorFriendly: 25,
    intensityMatch: 20,
    interestMatch: 20,
    accessibilityMatch: 10
  },

  // Hard exclusions for safety & comfort
  hardExclusions: {
    // If travelling with toddlers (<5 yrs), exclude high-intensity dangerous activities like white-water rafting
    excludeUnder5HighIntensity: true,
    // If seniors have limited mobility, flag activities requiring extensive walking
    flagSeniorExtensiveWalking: true,
    // If relaxed intensity is chosen, penalize or exclude high-intensity activities
    excludeRelaxedMismatch: true
  },

  // Plain-language rule explanations visible in the UI
  descriptions: [
    {
      rule: 'Toddler Safety Exclusion',
      criterion: 'Children Under 5 Years',
      action: 'Automatically excludes extreme sports and high-intensity river rapids for child safety.'
    },
    {
      rule: 'Senior Ease Scoring',
      criterion: 'Travelling with Seniors',
      action: 'Boosts destinations and attractions featuring minimal walking, ramps, and peaceful environments (+25 pts).'
    },
    {
      rule: 'Pace & Intensity Alignment',
      criterion: 'Intensity Preference (Relaxed / Moderate / Active)',
      action: 'Scores activities matching your travel pace; filters out rushed schedules for relaxed trips.'
    },
    {
      rule: 'Interest Affinity',
      criterion: 'Selected Interests (Spiritual, Culture, Nature, etc.)',
      action: 'Adds 5 points per matched interest tag to both destinations and individual attractions.'
    },
    {
      rule: 'Accessibility Support',
      criterion: 'Step-free / Wheelchair needs',
      action: 'Prioritizes locations with level paving, cable cars, golf cart shuttles, and elevator corridors.'
    }
  ]
};
