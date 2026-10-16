/**
 * Family-Friendly Group Planner Panel (Feature 12)
 * Transparent rule-based recommendations, "Why suggested" breakdown, and 1-click itinerary add.
 * Explicitly rule-based (No AI API).
 */

import { useState, useEffect } from 'react';
import { DESTINATIONS } from '../data/destinations.js';
import { scoreFamilyRecommendations } from '../utils/familyRecommend.js';
import { storage, generateUniqueId } from '../utils/storage.js';
import { formatDuration, formatINR } from '../utils/format.js';
import './FamilyPlanner.css';

export default function FamilyPlanner({ onAddActivityToDay }) {
  // Load preferences from localStorage or defaults
  const [preferences, setPreferences] = useState(() => {
    return storage.get('family_prefs', {
      hasChildren: true,
      childAgeBands: ['under5', '5to12'],
      hasSeniors: true,
      intensity: 'relaxed',
      interests: ['spiritual', 'culture and history', 'nature'],
      accessibility: ['stepFree', 'limitedWalking'],
      budgetTier: 'Budget'
    });
  });

  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [targetDayNumber, setTargetDayNumber] = useState(1);

  // Sync with storage
  useEffect(() => {
    storage.set('family_prefs', preferences);
  }, [preferences]);

  // Compute recommendations deterministically
  const results = scoreFamilyRecommendations(DESTINATIONS, preferences);

  const toggleInterest = (interest) => {
    const list = preferences.interests || [];
    const updated = list.includes(interest)
      ? list.filter((i) => i !== interest)
      : [...list, interest];
    setPreferences({ ...preferences, interests: updated });
  };

  const toggleAgeBand = (band) => {
    const bands = preferences.childAgeBands || [];
    const updated = bands.includes(band)
      ? bands.filter((b) => b !== band)
      : [...bands, band];
    setPreferences({ ...preferences, childAgeBands: updated });
  };

  const toggleAccessibility = (need) => {
    const list = preferences.accessibility || [];
    const updated = list.includes(need)
      ? list.filter((n) => n !== need)
      : [...list, need];
    setPreferences({ ...preferences, accessibility: updated });
  };

  const handleAddActivity = (dest, attr) => {
    if (!onAddActivityToDay) return;
    const activity = {
      id: generateUniqueId('act-rec'),
      title: attr.name,
      startTime: '10:00',
      durationMinutes: attr.durationMinutes || 60,
      costINR: attr.costINR || 0,
      category: dest.categories[0] || 'Cultural',
      destinationId: dest.id,
      destinationName: dest.name,
      lat: attr.lat,
      lng: attr.lng
    };
    onAddActivityToDay(targetDayNumber, activity);
  };

  return (
    <div className="family-planner-card" aria-label="Family and Group Travel Recommender">
      {/* Header */}
      <div className="family-header">
        <div>
          <span className="section-kicker">Transparent Recommendation Engine</span>
          <h3 className="family-title">Plan for My Family & Group</h3>
          <span className="family-sub">
            Smart suggestions (rule-based algorithm, no AI service). Safe pacing, accessible corridors, and age-appropriate sights.
          </span>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setShowHowItWorks(!showHowItWorks)}
        >
          {showHowItWorks ? 'Hide Rules ▲' : 'How It Works (No AI) ▼'}
        </button>
      </div>

      {/* "How It Works" Expander */}
      {showHowItWorks && (
        <div className="how-it-works-box">
          <h5 className="how-it-works-title">Deterministic Rule-Based Logic:</h5>
          <p className="how-it-works-desc">
            Unlike non-transparent AI models, TravelTales uses explicit scoring weights and hard safety exclusions defined in <code>data/familyRules.js</code>:
          </p>
          <ul className="rules-list">
            {results.rulesApplied.map((rule, idx) => (
              <li key={idx}>
                <strong>{rule.rule} ({rule.criterion}):</strong> {rule.action}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Preference Form */}
      <div className="family-form-grid">
        {/* Row 1: Children & Seniors */}
        <div className="pref-group">
          <label className="pref-label">Travelling with Children?</label>
          <div className="toggle-btn-group">
            <button
              type="button"
              className={`toggle-option-btn ${preferences.hasChildren ? 'active' : ''}`}
              onClick={() => setPreferences({ ...preferences, hasChildren: true })}
            >
              Yes (With Kids)
            </button>
            <button
              type="button"
              className={`toggle-option-btn ${!preferences.hasChildren ? 'active' : ''}`}
              onClick={() => setPreferences({ ...preferences, hasChildren: false })}
            >
              No Children
            </button>
          </div>

          {preferences.hasChildren && (
            <div className="age-bands-row">
              <span className="tiny-label">Age Groups:</span>
              <button
                type="button"
                className={`chip-toggle ${preferences.childAgeBands?.includes('under5') ? 'active' : ''}`}
                onClick={() => toggleAgeBand('under5')}
              >
                Toddler (&lt;5 yrs)
              </button>
              <button
                type="button"
                className={`chip-toggle ${preferences.childAgeBands?.includes('5to12') ? 'active' : ''}`}
                onClick={() => toggleAgeBand('5to12')}
              >
                Kids (5 - 12 yrs)
              </button>
              <button
                type="button"
                className={`chip-toggle ${preferences.childAgeBands?.includes('13to17') ? 'active' : ''}`}
                onClick={() => toggleAgeBand('13to17')}
              >
                Teens (13 - 17 yrs)
              </button>
            </div>
          )}
        </div>

        <div className="pref-group">
          <label className="pref-label">Senior Citizens Travelling?</label>
          <div className="toggle-btn-group">
            <button
              type="button"
              className={`toggle-option-btn ${preferences.hasSeniors ? 'active' : ''}`}
              onClick={() => setPreferences({ ...preferences, hasSeniors: true })}
            >
              Yes (Seniors Included)
            </button>
            <button
              type="button"
              className={`toggle-option-btn ${!preferences.hasSeniors ? 'active' : ''}`}
              onClick={() => setPreferences({ ...preferences, hasSeniors: false })}
            >
              No Seniors
            </button>
          </div>
        </div>

        {/* Row 2: Travel Pace & Accessibility */}
        <div className="pref-group">
          <label className="pref-label">Trip Intensity & Pace</label>
          <select
            className="form-control"
            value={preferences.intensity}
            onChange={(e) => setPreferences({ ...preferences, intensity: e.target.value })}
          >
            <option value="relaxed">Relaxed & Leisurely (Frequent rest stops)</option>
            <option value="moderate">Moderate (Standard sightseeing pace)</option>
            <option value="active">Active & Energetic (Hikes & full days)</option>
          </select>
        </div>

        <div className="pref-group">
          <label className="pref-label">Accessibility & Mobility Needs</label>
          <div className="accessibility-chips">
            <button
              type="button"
              className={`chip-toggle ${preferences.accessibility?.includes('stepFree') ? 'active' : ''}`}
              onClick={() => toggleAccessibility('stepFree')}
            >
              Wheelchair / Step-free
            </button>
            <button
              type="button"
              className={`chip-toggle ${preferences.accessibility?.includes('limitedWalking') ? 'active' : ''}`}
              onClick={() => toggleAccessibility('limitedWalking')}
            >
              Limited Walking / Ramps
            </button>
          </div>
        </div>
      </div>

      {/* Row 3: Interests Tags */}
      <div className="interests-selection-box">
        <label className="pref-label">Group Interests (Boosts matching score):</label>
        <div className="interests-chips-grid">
          {['spiritual', 'culture and history', 'nature', 'adventure', 'food', 'photography', 'shopping'].map((int) => {
            const isSelected = preferences.interests?.includes(int);
            return (
              <button
                type="button"
                key={int}
                className={`interest-chip ${isSelected ? 'selected' : ''}`}
                onClick={() => toggleInterest(int)}
              >
                {int} {isSelected && '✓'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recommendations Results List */}
      <div className="recommendations-results-stack">
        <div className="results-subheading-row">
          <h4 className="rec-section-title">
            Top Matched Destinations for Your Group ({results.recommendations.length})
          </h4>
          <div className="target-day-picker">
            <label className="target-day-label">Add activity to:</label>
            <select
              className="target-day-select"
              value={targetDayNumber}
              onChange={(e) => setTargetDayNumber(parseInt(e.target.value, 10))}
            >
              <option value="1">Day 1</option>
              <option value="2">Day 2</option>
              <option value="3">Day 3</option>
            </select>
          </div>
        </div>

        {results.recommendations.slice(0, 3).map((item) => {
          const dest = item.destination;

          return (
            <div key={dest.id} className="rec-destination-card">
              <div className="rec-dest-top">
                <div className="rec-title-wrap">
                  <h5 className="rec-dest-name">{dest.name}, {dest.state}</h5>
                  <span className="rec-match-score">Match Score: {item.matchScore}%</span>
                </div>
                <span className="badge badge-emerald">~{formatINR(dest.estimatedDailyBudgetINR?.total)}/day (est)</span>
              </div>

              {/* Why This Was Suggested */}
              <div className="why-suggested-box">
                <span className="why-title">Why this was suggested:</span>
                <ul className="why-list">
                  {item.matchedReasons.map((reason, i) => (
                    <li key={i}>✓ {reason}</li>
                  ))}
                </ul>
                {item.caveats.length > 0 && (
                  <div className="caveats-row">
                    <span className="caveat-label">Important Note:</span>
                    {item.caveats.map((c, i) => (
                      <span key={i} className="caveat-text">⚠️ {c}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* Recommended Activities Grid */}
              <div className="rec-attractions-section">
                <span className="rec-attr-heading">Top Group Activities:</span>
                <div className="rec-attr-grid">
                  {item.recommendedAttractions.slice(0, 2).map((attr) => (
                    <div key={attr.id} className="rec-attr-card">
                      <div className="rec-attr-info">
                        <strong>{attr.name}</strong>
                        <div className="rec-attr-meta">
                          <span>⏱️ {formatDuration(attr.durationMinutes)}</span>
                          <span>💰 {attr.costINR > 0 ? formatINR(attr.costINR) : 'Free'}</span>
                          {attr.reasons.map((r, ri) => (
                            <span key={ri} className="badge badge-sm badge-cultural">{r}</span>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-emerald btn-sm"
                        onClick={() => handleAddActivity(dest, attr)}
                        title={`Add ${attr.name} to Day ${targetDayNumber}`}
                      >
                        + Add to Day {targetDayNumber}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        {/* Exclusions Notice */}
        {results.exclusions.length > 0 && (
          <div className="exclusions-box">
            <h5 className="exclusions-title">Excluded for Safety & Comfort Rules:</h5>
            {results.exclusions.map((ex) => (
              <p key={ex.id} className="exclusion-item">
                🚫 <strong>{ex.name}:</strong> {ex.reason}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
