/**
 * Day-wise Vertical Itinerary Timeline (Feature 3)
 * With activity modal, inline conflict warnings, category icons, and rule-based auto-fill
 */

import { useState } from 'react';
import { formatINR, formatDuration, formatTime24to12 } from '../utils/format.js';
import { detectItineraryConflicts } from '../utils/conflicts.js';
import './ItineraryTimeline.css';

export default function ItineraryTimeline({
  days = [],
  destinations = [],
  onUpdateDays,
  onSuggestItinerary
}) {
  const [editingDayNum, setEditingDayNum] = useState(null);
  const [editingActivity, setEditingActivity] = useState(null); // null = add new, or object = edit
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formTime, setFormTime] = useState('09:00');
  const [formDuration, setFormDuration] = useState(60);
  const [formCost, setFormCost] = useState(0);
  const [formCategory, setFormCategory] = useState('Cultural');
  const [formDestId, setFormDestId] = useState('');
  const [formError, setFormError] = useState('');

  // Conflict analysis for inline markers
  const conflictAnalysis = detectItineraryConflicts(days);
  const conflictMap = {};
  conflictAnalysis.conflicts.forEach((c) => {
    if (c.activityId) {
      if (!conflictMap[c.activityId]) conflictMap[c.activityId] = [];
      conflictMap[c.activityId].push(c);
    }
  });

  const getCategoryIcon = (category) => {
    const lower = (category || '').toLowerCase();
    if (lower.includes('spiritual')) return '🕉️';
    if (lower.includes('adventure')) return '🚣';
    if (lower.includes('cultural')) return '🏰';
    if (lower.includes('nature')) return '🌿';
    return '🚗';
  };

  const getCategoryClass = (category) => {
    const lower = (category || '').toLowerCase();
    if (lower.includes('spiritual')) return 'cat-spiritual';
    if (lower.includes('adventure')) return 'cat-adventure';
    if (lower.includes('cultural')) return 'cat-cultural';
    if (lower.includes('nature')) return 'cat-nature';
    return 'cat-weekend';
  };

  const openAddModal = (dayNumber) => {
    setEditingDayNum(dayNumber);
    setEditingActivity(null);
    setFormTitle('');
    setFormTime('09:00');
    setFormDuration(60);
    setFormCost(0);
    setFormCategory('Cultural');
    setFormDestId(destinations[0]?.id || '');
    setFormError('');
    setIsActivityModalOpen(true);
  };

  const openEditModal = (dayNumber, activity) => {
    setEditingDayNum(dayNumber);
    setEditingActivity(activity);
    setFormTitle(activity.title || '');
    setFormTime(activity.startTime || '09:00');
    setFormDuration(activity.durationMinutes || 60);
    setFormCost(activity.costINR || 0);
    setFormCategory(activity.category || 'Cultural');
    setFormDestId(activity.destinationId || destinations[0]?.id || '');
    setFormError('');
    setIsActivityModalOpen(true);
  };

  const handleSaveActivity = (e) => {
    e.preventDefault();
    setFormError('');

    if (!formTitle.trim()) {
      setFormError('Activity title is required.');
      return;
    }

    if (!formTime) {
      setFormError('Please select a start time.');
      return;
    }

    const duration = parseInt(formDuration, 10);
    if (isNaN(duration) || duration <= 0) {
      setFormError('Duration must be greater than zero.');
      return;
    }

    const cost = parseFloat(formCost);
    if (isNaN(cost) || cost < 0) {
      setFormError('Cost cannot be negative.');
      return;
    }

    const matchedDest = destinations.find((d) => d.id === formDestId) || destinations[0];

    const newActivity = {
      id: editingActivity ? editingActivity.id : `act-${Date.now()}`,
      title: formTitle.trim(),
      startTime: formTime,
      durationMinutes: duration,
      costINR: cost,
      category: formCategory,
      destinationId: matchedDest?.id || '',
      destinationName: matchedDest?.name || '',
      lat: editingActivity?.lat || matchedDest?.lat,
      lng: editingActivity?.lng || matchedDest?.lng
    };

    const updatedDays = days.map((day) => {
      if (day.dayNumber !== editingDayNum) return day;

      let acts = day.activities || [];
      if (editingActivity) {
        // Replace existing
        acts = acts.map((a) => (a.id === editingActivity.id ? newActivity : a));
      } else {
        // Append new
        acts = [...acts, newActivity];
      }

      // Sort by start time
      acts.sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));

      return { ...day, activities: acts };
    });

    onUpdateDays(updatedDays);
    setIsActivityModalOpen(false);
  };

  const handleDeleteActivity = (dayNumber, activityId) => {
    const updatedDays = days.map((day) => {
      if (day.dayNumber !== dayNumber) return day;
      return {
        ...day,
        activities: (day.activities || []).filter((a) => a.id !== activityId)
      };
    });
    onUpdateDays(updatedDays);
  };

  return (
    <div className="timeline-section" aria-label="Day-wise Itinerary Timeline">
      {/* Timeline Controls Bar */}
      <div className="timeline-toolbar">
        <div>
          <h3 className="timeline-heading">Day-by-Day Schedule ({days.length} Days)</h3>
          <span className="timeline-subheading">
            Add sights, set timings, or use smart rule-based auto-scheduling.
          </span>
        </div>

        {onSuggestItinerary && destinations.length > 0 && (
          <button
            type="button"
            className="btn btn-emerald btn-sm"
            onClick={onSuggestItinerary}
            title="Auto-fill schedule from destination attractions (rule-based algorithm, no AI)"
          >
            ✨ Suggest Itinerary (Rule-Based)
          </button>
        )}
      </div>

      {/* Days Stack */}
      <div className="timeline-days-stack">
        {days.map((day) => {
          const acts = day.activities || [];

          return (
            <div key={day.dayNumber} className="timeline-day-card">
              {/* Day Header */}
              <div className="day-card-header">
                <div className="day-title-wrap">
                  <span className="day-pill">Day {day.dayNumber}</span>
                  <span className="day-date">{day.displayDate || day.date}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => openAddModal(day.dayNumber)}
                >
                  + Add Activity
                </button>
              </div>

              {/* Day Activities Vertical Spine */}
              {acts.length > 0 ? (
                <div className="day-activities-spine">
                  {acts.map((act) => {
                    const conflicts = conflictMap[act.id] || [];
                    const hasError = conflicts.some((c) => c.severity === 'error');
                    const hasWarning = conflicts.some((c) => c.severity === 'warning');

                    return (
                      <div
                        key={act.id}
                        id={`act-item-${act.id}`}
                        className={`activity-item-card ${hasError ? 'border-error' : hasWarning ? 'border-warning' : ''}`}
                      >
                        <div className={`activity-icon-bubble ${getCategoryClass(act.category)}`}>
                          {getCategoryIcon(act.category)}
                        </div>

                        <div className="activity-main-info">
                          <div className="activity-top-row">
                            <span className="activity-time-badge">
                              {formatTime24to12(act.startTime)} • {formatDuration(act.durationMinutes)}
                            </span>
                            <span className={`badge ${getCategoryClass(act.category)}`}>
                              {act.category}
                            </span>
                          </div>

                          <h4 className="activity-title">{act.title}</h4>

                          <div className="activity-meta-row">
                            {act.destinationName && (
                              <span className="activity-dest-name">📍 {act.destinationName}</span>
                            )}
                            <span className="activity-cost-badge">
                              {act.costINR > 0 ? formatINR(act.costINR) : 'Free / Included'}
                            </span>
                          </div>

                          {/* Inline Conflict Alerts */}
                          {conflicts.length > 0 && (
                            <div className="activity-conflicts-box">
                              {conflicts.map((c) => (
                                <span key={c.id} className={`inline-conflict-tag tag-${c.severity}`}>
                                  {c.severity === 'error' ? '🚨 Overlap: ' : '⚠️ '}
                                  {c.message}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="activity-actions">
                          <button
                            type="button"
                            className="act-btn-edit"
                            onClick={() => openEditModal(day.dayNumber, act)}
                            title="Edit activity"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            className="act-btn-delete"
                            onClick={() => handleDeleteActivity(day.dayNumber, act.id)}
                            title="Delete activity"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="day-empty-state">
                  <span>No activities planned for Day {day.dayNumber}.</span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => openAddModal(day.dayNumber)}
                  >
                    + Schedule something
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add / Edit Activity Modal */}
      {isActivityModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsActivityModalOpen(false)}>
          <div className="activity-modal-box" onClick={(e) => e.stopPropagation()}>
            <h4 className="activity-modal-title">
              {editingActivity ? 'Edit Activity' : `Add Activity (Day ${editingDayNum})`}
            </h4>

            {formError && <div className="form-error-alert">{formError}</div>}

            <form onSubmit={handleSaveActivity} className="activity-form">
              <div className="form-group">
                <label className="form-label" htmlFor="actTitleInput">Activity / Attraction Title *</label>
                <input
                  id="actTitleInput"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Banke Bihari Darshan or Sunset Boat Ride"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="actStartTimeInput">Start Time (24h) *</label>
                  <input
                    id="actStartTimeInput"
                    type="time"
                    className="form-control"
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="actDurationInput">Duration (Minutes) *</label>
                  <input
                    id="actDurationInput"
                    type="number"
                    min="10"
                    step="5"
                    className="form-control"
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="actCategorySelect">Theme Category</label>
                  <select
                    id="actCategorySelect"
                    className="form-control"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                  >
                    <option value="Spiritual">Spiritual (Purple)</option>
                    <option value="Cultural">Cultural (Yellow)</option>
                    <option value="Adventure">Adventure (Coral)</option>
                    <option value="Nature">Nature (Emerald)</option>
                    <option value="Weekend Getaways">Weekend Getaway (Sky Blue)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="actCostInput">Estimated Cost (₹)</label>
                  <input
                    id="actCostInput"
                    type="number"
                    min="0"
                    step="50"
                    className="form-control"
                    value={formCost}
                    onChange={(e) => setFormCost(e.target.value)}
                  />
                </div>
              </div>

              {destinations.length > 0 && (
                <div className="form-group">
                  <label className="form-label" htmlFor="actDestSelect">Destination City</label>
                  <select
                    id="actDestSelect"
                    className="form-control"
                    value={formDestId}
                    onChange={(e) => setFormDestId(e.target.value)}
                  >
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="activity-form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsActivityModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-emerald">
                  {editingActivity ? 'Save Changes' : 'Add to Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
