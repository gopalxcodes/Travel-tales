/**
 * Itinerary Conflict Checker UI Panel (Feature 11)
 * Displays automated warnings, overlaps, transit gaps, and provides 1-click quick-fixes
 */

import { useState } from 'react';
import { detectItineraryConflicts } from '../utils/conflicts.js';
import './ConflictPanel.css';

export default function ConflictPanel({ days = [], onApplyQuickFix, onFocusActivity }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [dismissedIds, setDismissedIds] = useState([]);

  const analysis = detectItineraryConflicts(days);
  const visibleConflicts = analysis.conflicts.filter((c) => !dismissedIds.includes(c.id));

  const errors = visibleConflicts.filter((c) => c.severity === 'error');
  const warnings = visibleConflicts.filter((c) => c.severity === 'warning');

  const handleDismiss = (id) => {
    setDismissedIds((prev) => [...prev, id]);
  };

  if (!analysis.hasConflicts || visibleConflicts.length === 0) {
    return (
      <div className="conflict-panel-clean" role="status">
        <div className="clean-badge-icon">✓</div>
        <div className="clean-text-wrap">
          <strong className="clean-title">Schedule Check Passed</strong>
          <span className="clean-desc">No time overlaps, late hours, or tight transit gaps detected!</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`conflict-panel ${errors.length > 0 ? 'has-errors' : 'has-warnings'}`}>
      <div
        className="conflict-panel-header"
        onClick={() => setIsExpanded(!isExpanded)}
        tabIndex={0}
        role="button"
        aria-expanded={isExpanded}
      >
        <div className="conflict-header-left">
          <span className="conflict-status-icon">
            {errors.length > 0 ? '🚨' : '⚠️'}
          </span>
          <div>
            <h4 className="conflict-heading">Schedule Conflict Engine</h4>
            <span className="conflict-subtitle">
              Automated timetable & transit analysis ({errors.length} Errors, {warnings.length} Warnings)
            </span>
          </div>
        </div>

        <div className="conflict-header-right">
          <span className="conflict-toggle-icon">{isExpanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {isExpanded && (
        <div className="conflict-panel-body">
          <div className="conflict-items-list">
            {visibleConflicts.map((item) => (
              <div key={item.id} className={`conflict-card severity-${item.severity}`}>
                <div className="conflict-card-top">
                  <span className={`badge severity-badge badge-${item.severity}`}>
                    {item.severity.toUpperCase()} • Day {item.dayNumber}
                  </span>
                  {item.severity !== 'error' && (
                    <button
                      type="button"
                      className="dismiss-conflict-btn"
                      onClick={() => handleDismiss(item.id)}
                      title="Dismiss this warning"
                    >
                      Dismiss ✕
                    </button>
                  )}
                </div>

                <p className="conflict-message">{item.message}</p>
                <p className="conflict-suggestion">💡 <strong>Suggestion:</strong> {item.suggestion}</p>

                <div className="conflict-actions-row">
                  {item.quickFix && onApplyQuickFix && (
                    <button
                      type="button"
                      className="btn btn-emerald btn-sm quick-fix-btn"
                      onClick={() => onApplyQuickFix(item.dayNumber, item.activityId, item.quickFix)}
                    >
                      ⚡ Apply Quick Fix
                    </button>
                  )}

                  {item.activityId && onFocusActivity && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm jump-act-btn"
                      onClick={() => onFocusActivity(item.dayNumber, item.activityId)}
                    >
                      Jump to Activity
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="conflict-panel-footnote">
            ℹ️ Transit buffer estimates are calculated via Haversine geographic distance and estimated city speeds. Real local traffic may vary.
          </div>
        </div>
      )}
    </div>
  );
}
