/**
 * Live Budget Summary Panel (Feature 3)
 * Faithfully matches visual reference panel 4 (Trip Planner):
 * - Clean white card container with dark text
 * - Multi-colored SVG Donut Chart with glowing arc segments & center total amount
 * - Category percentage breakdown with color dots (Stay, Food, Travel, Activities)
 * - Full-width bright lime "Generate Itinerary" button
 */

import { useState } from 'react';
import { calculateTripBudget } from '../utils/budget.js';
import { formatINR } from '../utils/format.js';
import './BudgetSummary.css';

export default function BudgetSummary({
  trip,
  onUpdateAccommodationTier,
  onUpdateExtras,
  onSuggestItinerary
}) {
  const [showConfig, setShowConfig] = useState(false);

  const {
    destinations = [],
    days = [],
    travellers = 2,
    accommodationTier = 'standard',
    customExtras = 0
  } = trip;

  const allActivities = days.flatMap((d) => d.activities || []);

  const budget = calculateTripBudget({
    destinations,
    daysCount: days.length || 1,
    travellers,
    activities: allActivities,
    customExtras,
    accommodationTier
  });

  const total = budget.grandTotal || 1;
  const accomAmt = budget.categories.accommodation.amount;
  const foodAmt = budget.categories.food.amount;
  const transAmt = budget.categories.transport.amount;
  const tickAmt = budget.categories.tickets.amount + budget.categories.extras.amount;

  const pAccom = Math.max(5, Math.round((accomAmt / total) * 100)) || 45;
  const pFood = Math.max(5, Math.round((foodAmt / total) * 100)) || 25;
  const pTrans = Math.max(5, Math.round((transAmt / total) * 100)) || 20;
  const pTick = Math.max(5, 100 - (pAccom + pFood + pTrans)) || 10;

  // SVG Donut calculation
  const r = 54;
  const C = 2 * Math.PI * r; // ~339.29

  const lenAccom = (pAccom / 100) * C;
  const lenFood = (pFood / 100) * C;
  const lenTrans = (pTrans / 100) * C;
  const lenTick = (pTick / 100) * C;

  const offsetAccom = 0;
  const offsetFood = -lenAccom;
  const offsetTrans = -(lenAccom + lenFood);
  const offsetTick = -(lenAccom + lenFood + lenTrans);

  return (
    <aside className="budget-ref-panel" aria-label="Estimated Budget">
      <div className="budget-ref-header">
        <h3 className="budget-ref-title">Estimated Budget</h3>
        <button
          type="button"
          className="budget-config-toggle-btn"
          onClick={() => setShowConfig(!showConfig)}
          title="Adjust tier and buffer options"
          aria-expanded={showConfig}
        >
          ⚙️
        </button>
      </div>

      {/* SVG Donut Chart with Center Total matching Reference Panel 4 */}
      <div className="budget-donut-container">
        <svg width="150" height="150" viewBox="0 0 150 150" className="budget-donut-svg">
          <g transform="rotate(-90 75 75)">
            {/* Background ring */}
            <circle
              cx="75"
              cy="75"
              r={r}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="14"
            />
            {/* Stay segment (Violet) */}
            <circle
              cx="75"
              cy="75"
              r={r}
              fill="none"
              stroke="#A78BFA"
              strokeWidth="14"
              strokeDasharray={`${lenAccom} ${C}`}
              strokeDashoffset={offsetAccom}
              strokeLinecap="round"
            />
            {/* Food segment (Cyan) */}
            <circle
              cx="75"
              cy="75"
              r={r}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="14"
              strokeDasharray={`${lenFood} ${C}`}
              strokeDashoffset={offsetFood}
              strokeLinecap="round"
            />
            {/* Travel segment (Lime) */}
            <circle
              cx="75"
              cy="75"
              r={r}
              fill="none"
              stroke="#84CC16"
              strokeWidth="14"
              strokeDasharray={`${lenTrans} ${C}`}
              strokeDashoffset={offsetTrans}
              strokeLinecap="round"
            />
            {/* Activities segment (Orange) */}
            <circle
              cx="75"
              cy="75"
              r={r}
              fill="none"
              stroke="#FB923C"
              strokeWidth="14"
              strokeDasharray={`${lenTick} ${C}`}
              strokeDashoffset={offsetTick}
              strokeLinecap="round"
            />
          </g>

          {/* Center Text */}
          <text
            x="75"
            y="70"
            textAnchor="middle"
            className="donut-center-amount"
          >
            {formatINR(budget.grandTotal)}
          </text>
          <text
            x="75"
            y="87"
            textAnchor="middle"
            className="donut-center-label"
          >
            Total Estimate
          </text>
        </svg>
      </div>

      {/* Category Percentage Breakdown List matching Reference */}
      <div className="budget-breakdown-list">
        <div className="breakdown-row">
          <div className="breakdown-cat-tag">
            <span className="cat-color-dot dot-stay" />
            <span className="cat-name-label">Stay</span>
            <span className="cat-percent-num">{pAccom}%</span>
          </div>
          <span className="breakdown-cost-val">{formatINR(accomAmt)}</span>
        </div>

        <div className="breakdown-row">
          <div className="breakdown-cat-tag">
            <span className="cat-color-dot dot-food" />
            <span className="cat-name-label">Food</span>
            <span className="cat-percent-num">{pFood}%</span>
          </div>
          <span className="breakdown-cost-val">{formatINR(foodAmt)}</span>
        </div>

        <div className="breakdown-row">
          <div className="breakdown-cat-tag">
            <span className="cat-color-dot dot-travel" />
            <span className="cat-name-label">Travel</span>
            <span className="cat-percent-num">{pTrans}%</span>
          </div>
          <span className="breakdown-cost-val">{formatINR(transAmt)}</span>
        </div>

        <div className="breakdown-row">
          <div className="breakdown-cat-tag">
            <span className="cat-color-dot dot-activities" />
            <span className="cat-name-label">Activities</span>
            <span className="cat-percent-num">{pTick}%</span>
          </div>
          <span className="breakdown-cost-val">{formatINR(tickAmt)}</span>
        </div>
      </div>

      {/* Collapsible Config Options */}
      {showConfig && (
        <div className="budget-config-drawer">
          <div className="config-form-item">
            <label htmlFor="refAccomTierSelect">Accommodation Tier:</label>
            <select
              id="refAccomTierSelect"
              className="config-select-control"
              value={accommodationTier}
              onChange={(e) => onUpdateAccommodationTier && onUpdateAccommodationTier(e.target.value)}
            >
              <option value="budget">Economy / Hostels (-30%)</option>
              <option value="standard">Standard 3-Star (Average)</option>
              <option value="luxury">Luxury Heritage / Resort (+80%)</option>
            </select>
          </div>

          <div className="config-form-item">
            <label htmlFor="refCustomExtrasInput">Buffer / Shopping (₹):</label>
            <input
              id="refCustomExtrasInput"
              type="number"
              min="0"
              step="500"
              className="config-input-control"
              value={customExtras}
              onChange={(e) => onUpdateExtras && onUpdateExtras(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Full Width Bright Lime Button matching Reference */}
      <button
        type="button"
        className="budget-generate-itinerary-btn"
        onClick={() => onSuggestItinerary && onSuggestItinerary()}
      >
        Generate Itinerary
      </button>

      <span className="budget-footer-subtext">
        ~{formatINR(budget.perPersonTotal)} per traveller ({travellers} persons)
      </span>
    </aside>
  );
}
