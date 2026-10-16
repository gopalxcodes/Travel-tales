/**
 * Interactive Trip Planner Page (Stage 4)
 * Dates & travellers validation, multi-destination selection, day-wise timeline,
 * rule-based auto-fill, conflict engine, budget calculator, and export integration.
 */

import { useState } from 'react';
import { useTravel } from '../context/travelContextBase.js';
import { DESTINATIONS } from '../data/destinations.js';
import { validateTripDates, generateDaysFromDates, getTodayDateString } from '../utils/dates.js';
import ItineraryTimeline from '../components/ItineraryTimeline.jsx';
import BudgetSummary from '../components/BudgetSummary.jsx';
import ConflictPanel from '../components/ConflictPanel.jsx';
import ExpenseSplitter from '../components/ExpenseSplitter.jsx';
import PackingChecklist from '../components/PackingChecklist.jsx';
import TripNotes from '../components/TripNotes.jsx';
import FamilyPlanner from '../components/FamilyPlanner.jsx';
import ExportModal from '../components/ExportModal.jsx';
import './PlannerPage.css';

export default function PlannerPage() {
  const {
    activeTrip,
    updateActiveTrip,
    saveActiveTrip,
    resetActiveTrip,
    showToast
  } = useTravel();

  // Active Tab: 'details', 'itinerary', 'family', 'budget', 'packing', 'notes'
  const [activeTab, setActiveTab] = useState('details');
  const [dateError, setDateError] = useState('');
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [showAddCityModal, setShowAddCityModal] = useState(false);

  const {
    name = 'Himachal Adventure',
    destinations = [],
    startDate = '',
    endDate = '',
    travellers = 2,
    days = [],
    checklist = [],
    notes = '',
    expenses = []
  } = activeTrip;

  // Change Trip Name
  const handleNameChange = (e) => {
    updateActiveTrip({ name: e.target.value });
  };

  // Change Dates with Validation
  const handleDateChange = (newStart, newEnd) => {
    setDateError('');
    const validation = validateTripDates(newStart, newEnd);
    if (!validation.valid) {
      setDateError(validation.error);
      return;
    }

    // Generate or preserve days
    const newDays = generateDaysFromDates(newStart, newEnd);
    const mergedDays = newDays.map((nd, idx) => {
      const existing = days[idx];
      return {
        ...nd,
        activities: existing ? existing.activities : []
      };
    });

    updateActiveTrip({
      startDate: newStart,
      endDate: newEnd,
      days: mergedDays
    });
    showToast(`Trip duration updated: ${mergedDays.length} Days`, 'info');
  };

  // Stepper increment/decrement for travellers
  const handleTravellerStep = (delta) => {
    const nextVal = Math.min(20, Math.max(1, travellers + delta));
    updateActiveTrip({ travellers: nextVal });
  };

  // Destination Toggle in Trip
  const handleToggleDestination = (dest) => {
    const exists = destinations.some((d) => d.id === dest.id);
    if (exists && destinations.length === 1) {
      showToast('Your trip must include at least one destination.', 'warning');
      return;
    }
    const updated = exists
      ? destinations.filter((d) => d.id !== dest.id)
      : [...destinations, dest];
    updateActiveTrip({ destinations: updated });
  };

  // Rule-Based "Suggest an Itinerary"
  const handleSuggestItinerary = () => {
    if (destinations.length === 0 || days.length === 0) return;

    // Collect all attractions from selected destinations
    const availableAttractions = destinations.flatMap((d) =>
      (d.attractions || []).map((a) => ({ ...a, destinationName: d.name, destinationId: d.id }))
    );

    if (availableAttractions.length === 0) {
      showToast('No attraction templates found for selected destinations.', 'warning');
      return;
    }

    const timeSlots = ['09:00', '14:00', '18:00'];
    let attrIndex = 0;

    const populatedDays = days.map((day) => {
      const dayActivities = [];
      for (let s = 0; s < timeSlots.length; s++) {
        if (attrIndex >= availableAttractions.length) break;
        const attr = availableAttractions[attrIndex];
        dayActivities.push({
          id: `act-sugg-${day.dayNumber}-${s}-${Date.now()}`,
          title: attr.name,
          startTime: timeSlots[s],
          durationMinutes: attr.durationMinutes || 60,
          costINR: attr.costINR || 0,
          category: attr.interestTags?.[0] ? attr.interestTags[0].charAt(0).toUpperCase() + attr.interestTags[0].slice(1) : 'Cultural',
          destinationId: attr.destinationId,
          destinationName: attr.destinationName,
          lat: attr.lat,
          lng: attr.lng
        });
        attrIndex++;
      }
      return { ...day, activities: dayActivities };
    });

    updateActiveTrip({ days: populatedDays });
    showToast('Suggested itinerary generated using rule-based scheduling (No AI)!', 'success');
  };

  // Quick Fix Conflict Handler
  const handleApplyQuickFix = (dayNumber, activityId, fix) => {
    if (!fix) return;

    const updatedDays = days.map((day) => {
      if (day.dayNumber !== dayNumber) return day;

      const updatedActs = (day.activities || []).map((act) => {
        if (act.id !== activityId) return act;

        if (fix.action === 'shiftTime') {
          return { ...act, startTime: fix.newTime };
        }
        if (fix.action === 'setDuration') {
          return { ...act, durationMinutes: fix.minutes };
        }
        return act;
      });

      return { ...day, activities: updatedActs };
    });

    updateActiveTrip({ days: updatedDays });
    showToast('Conflict resolved with recommended fix!', 'success');
  };

  const handleFocusActivity = (dayNumber, activityId) => {
    setActiveTab('itinerary');
    setTimeout(() => {
      const el = document.getElementById(`act-item-${activityId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.style.transition = 'box-shadow 0.3s ease';
        el.style.boxShadow = '0 0 0 4px var(--color-coral-primary)';
        setTimeout(() => {
          el.style.boxShadow = 'none';
        }, 2000);
      }
    }, 150);
  };

  const handleAddActivityFromRecommender = (targetDayNum, activity) => {
    const updatedDays = days.map((d) => {
      if (d.dayNumber === targetDayNum) {
        return {
          ...d,
          activities: [...(d.activities || []), activity].sort((a, b) =>
            (a.startTime || '').localeCompare(b.startTime || '')
          )
        };
      }
      return d;
    });

    updateActiveTrip({ days: updatedDays });
    showToast(`Added "${activity.title}" to Day ${targetDayNum}!`, 'success');
    setActiveTab('itinerary');
  };

  return (
    <div className="planner-page container">
      {/* 1. Planner Header & Action Bar matching Reference Panel 4 */}
      <div className="planner-top-header">
        <div className="planner-title-block">
          <h1 className="planner-page-title">Trip Planner</h1>
          <p className="planner-page-subtitle">
            Create your perfect itinerary with AI-powered suggestions.
          </p>
        </div>

        <div className="planner-header-actions">
          <button
            type="button"
            className="planner-lime-save-btn"
            onClick={saveActiveTrip}
          >
            💾 Save Trip
          </button>
          <button
            type="button"
            className="planner-glass-export-btn"
            onClick={() => setIsExportOpen(true)}
          >
            Export ▾
          </button>
        </div>
      </div>

      {dateError && <div className="date-error-banner">{dateError}</div>}

      {/* 2. Main Two-Column Layout: Left White Panel + Right White Panel */}
      <div className="planner-two-col-layout">
        {/* Left Column: White Workspace Card */}
        <div className="planner-white-panel">
          {/* Pill Navigation matching Reference */}
          <div className="planner-nav-pills" role="tablist">
            <button
              type="button"
              className={`nav-pill-btn ${activeTab === 'details' ? 'active' : ''}`}
              onClick={() => setActiveTab('details')}
              role="tab"
              aria-selected={activeTab === 'details'}
            >
              Trip Details
            </button>
            <button
              type="button"
              className={`nav-pill-btn ${activeTab === 'itinerary' ? 'active' : ''}`}
              onClick={() => setActiveTab('itinerary')}
              role="tab"
              aria-selected={activeTab === 'itinerary'}
            >
              Itinerary
            </button>
            <button
              type="button"
              className={`nav-pill-btn ${activeTab === 'family' ? 'active' : ''}`}
              onClick={() => setActiveTab('family')}
              role="tab"
              aria-selected={activeTab === 'family'}
            >
              Family
            </button>
            <button
              type="button"
              className={`nav-pill-btn ${activeTab === 'budget' ? 'active' : ''}`}
              onClick={() => setActiveTab('budget')}
              role="tab"
              aria-selected={activeTab === 'budget'}
            >
              Budget
            </button>
            <button
              type="button"
              className={`nav-pill-btn ${activeTab === 'packing' ? 'active' : ''}`}
              onClick={() => setActiveTab('packing')}
              role="tab"
              aria-selected={activeTab === 'packing'}
            >
              Packing
            </button>
            <button
              type="button"
              className={`nav-pill-btn ${activeTab === 'notes' ? 'active' : ''}`}
              onClick={() => setActiveTab('notes')}
              role="tab"
              aria-selected={activeTab === 'notes'}
            >
              Notes
            </button>
          </div>

          {/* Form Fields: Trip Name, Dates, Travellers Stepper, Destinations Chips */}
          <div className="planner-form-section">
            <div className="form-item-tripname">
              <label htmlFor="tripNameInput" className="form-field-label">Trip Name</label>
              <input
                id="tripNameInput"
                type="text"
                className="planner-input-field"
                value={name}
                onChange={handleNameChange}
                placeholder="e.g. Himachal Adventure"
              />
            </div>

            {/* Dates & Travellers 3-column row */}
            <div className="planner-3col-row">
              <div className="form-item-col">
                <label htmlFor="startDatePicker" className="form-field-label">Start Date</label>
                <div className="input-with-icon">
                  <input
                    id="startDatePicker"
                    type="date"
                    min={getTodayDateString()}
                    className="planner-input-field"
                    value={startDate}
                    onChange={(e) => handleDateChange(e.target.value, endDate)}
                  />
                </div>
              </div>

              <div className="form-item-col">
                <label htmlFor="endDatePicker" className="form-field-label">End Date</label>
                <div className="input-with-icon">
                  <input
                    id="endDatePicker"
                    type="date"
                    min={startDate || getTodayDateString()}
                    className="planner-input-field"
                    value={endDate}
                    onChange={(e) => handleDateChange(startDate, e.target.value)}
                  />
                </div>
              </div>

              <div className="form-item-col">
                <label className="form-field-label">Travellers</label>
                <div className="stepper-control">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => handleTravellerStep(-1)}
                    disabled={travellers <= 1}
                    aria-label="Decrease travellers"
                  >
                    −
                  </button>
                  <span className="stepper-val">{travellers}</span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => handleTravellerStep(1)}
                    disabled={travellers >= 20}
                    aria-label="Increase travellers"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Destinations Chips Row */}
            <div className="form-item-destinations">
              <label className="form-field-label">Destinations</label>
              <div className="destinations-chips-wrap">
                {destinations.map((d) => (
                  <span key={d.id} className="ref-dest-chip">
                    {d.name}
                    <button
                      type="button"
                      onClick={() => handleToggleDestination(d)}
                      className="ref-chip-close"
                      title={`Remove ${d.name}`}
                      aria-label={`Remove ${d.name}`}
                    >
                      ✕
                    </button>
                  </span>
                ))}

                {/* Add Destination Dropdown / Button */}
                <select
                  className="ref-add-dest-select"
                  value=""
                  onChange={(e) => {
                    const found = DESTINATIONS.find((d) => d.id === e.target.value);
                    if (found) handleToggleDestination(found);
                  }}
                  aria-label="Add destination"
                >
                  <option value="">+ Add Destination</option>
                  {DESTINATIONS.filter((d) => !destinations.some((cd) => cd.id === d.id)).map((d) => (
                    <option key={d.id} value={d.id}>{d.name} ({d.state})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Active Tab Workspace Content */}
          <div className="planner-tab-body">
            {activeTab === 'details' && (
              <div className="details-overview-box">
                <div className="details-stat-banner">
                  <div className="stat-pill">
                    <span className="stat-num">{destinations.length}</span>
                    <span className="stat-desc">Destinations</span>
                  </div>
                  <div className="stat-pill">
                    <span className="stat-num">{days.length}</span>
                    <span className="stat-desc">Days Planned</span>
                  </div>
                  <div className="stat-pill">
                    <span className="stat-num">{travellers}</span>
                    <span className="stat-desc">Travellers</span>
                  </div>
                </div>

                {/* Conflict Panel Alert */}
                <ConflictPanel
                  days={days}
                  onApplyQuickFix={handleApplyQuickFix}
                  onFocusActivity={handleFocusActivity}
                />

                <div className="details-prompt-box">
                  <div className="prompt-text">
                    <strong>Rule-Based Schedule Available:</strong> Populate your timeline with intelligent regional scheduling across your selected destinations.
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      handleSuggestItinerary();
                      setActiveTab('itinerary');
                    }}
                  >
                    Generate Schedule & View Itinerary →
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'itinerary' && (
              <div className="itinerary-tab-pane">
                <ConflictPanel
                  days={days}
                  onApplyQuickFix={handleApplyQuickFix}
                  onFocusActivity={handleFocusActivity}
                />
                <ItineraryTimeline
                  days={days}
                  destinations={destinations}
                  onUpdateDays={(newDays) => updateActiveTrip({ days: newDays })}
                  onSuggestItinerary={handleSuggestItinerary}
                />
              </div>
            )}

            {activeTab === 'family' && (
              <div className="family-tab-pane">
                <FamilyPlanner
                  onAddActivityToDay={handleAddActivityFromRecommender}
                />
              </div>
            )}

            {activeTab === 'budget' && (
              <div className="budget-tab-pane">
                <ExpenseSplitter
                  trip={activeTrip}
                  onUpdateTripExpenses={(newExpenses) => updateActiveTrip({ expenses: newExpenses })}
                  onUpdateTravellers={(newNames) => updateActiveTrip({ travellerNames: newNames })}
                />
              </div>
            )}

            {activeTab === 'packing' && (
              <div className="packing-tab-pane">
                <PackingChecklist
                  items={checklist}
                  onUpdateItems={(newChecklist) => updateActiveTrip({ checklist: newChecklist })}
                />
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="notes-tab-pane">
                <TripNotes
                  notes={notes}
                  onUpdateNotes={(newNotes) => updateActiveTrip({ notes: newNotes })}
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Estimated Budget Panel matching Reference */}
        <div className="planner-right-panel">
          <BudgetSummary
            trip={activeTrip}
            onUpdateAccommodationTier={(tier) => updateActiveTrip({ accommodationTier: tier })}
            onUpdateExtras={(extras) => updateActiveTrip({ customExtras: extras })}
            onSuggestItinerary={handleSuggestItinerary}
          />
        </div>
      </div>

      {/* Export Itinerary Modal */}
      {isExportOpen && (
        <ExportModal
          trip={activeTrip}
          onClose={() => setIsExportOpen(false)}
        />
      )}
    </div>
  );
}
