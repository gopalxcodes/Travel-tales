/**
 * Destination Detail Modal for TravelTales
 * Matches visual reference panel 5:
 * - Mountain hero with dark overlay and ★ 4.8 (1.2k reviews) badge
 * - Bold title, state, description, circular heart button, and bright lime "+ Add to Trip" CTA
 * - Refined tab system: Overview, Things to Do, Stay, Food, Best Time, How to Reach
 * - Quick stats row: Best Time, Ideal Duration, Budget Range
 * - Dynamic tab content with attractions, food, transit, tips, and reviews
 */

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTravel } from '../context/travelContextBase.js';
import { formatINR, formatDuration } from '../utils/format.js';
import ReviewSection from './ReviewSection.jsx';
import './DestinationModal.css';

export default function DestinationModal({ destination, onClose, onAddToTrip }) {
  const modalRef = useRef(null);
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useTravel();
  const [activeModalTab, setActiveModalTab] = useState('overview');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  if (!destination) return null;

  const {
    id,
    name,
    state,
    rating = 4.8,
    tagline,
    description,
    categories = [],
    image,
    recommendedDurationDays = 3,
    budgetTier = 'Mid-range',
    estimatedDailyBudgetINR = {},
    bestTimeToVisit = 'Oct - March',
    howToReach = 'Nearest Airport: Bhuntar (50km). Luxury Volvo buses from Delhi & Chandigarh.',
    localFood = ['Siddu', 'Trout Fish', 'Kullu Dham', 'Babru'],
    travelTips = ['Carry warm layers even in summer evenings.', 'Book Rohtang Pass permits in advance.'],
    attractions = []
  } = destination;

  const favorited = isFavorite(id);
  const dailyTotal = estimatedDailyBudgetINR.total || 4500;

  const handleBookStay = () => {
    onClose();
    navigate(`/booking?destId=${id}`);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-dest-title">
      <div className="modal-container" onClick={(e) => e.stopPropagation()} ref={modalRef}>
        {/* Close Button */}
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close destination details"
        >
          ✕
        </button>

        {/* Hero Header matching Reference Panel 5 */}
        <div className="modal-hero">
          <img src={image} alt={name} className="modal-hero-img" />
          <div className="modal-hero-overlay" />

          {/* Top-Left Rating Chip matching Reference */}
          <div className="modal-rating-chip">
            <span className="rating-star">★</span>
            <span>{rating} (1.2k reviews)</span>
          </div>

          {/* Hero Content Block */}
          <div className="modal-hero-content">
            <div className="modal-title-actions-row">
              <div className="modal-heading-text">
                <h2 id="modal-dest-title" className="modal-title">{name}</h2>
                <span className="modal-state-sub">{state}</span>
              </div>

              {/* Action Buttons: Heart + Lime Add to Trip matching Reference */}
              <div className="modal-hero-actions">
                <button
                  type="button"
                  className={`modal-heart-circle-btn ${favorited ? 'favorited' : ''}`}
                  onClick={() => toggleFavorite(id)}
                  aria-pressed={favorited}
                  aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill={favorited ? '#F43F5E' : 'rgba(0,0,0,0.2)'} stroke={favorited ? '#F43F5E' : '#FFFFFF'} strokeWidth="2.2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="modal-lime-add-btn"
                  onClick={() => onAddToTrip && onAddToTrip(destination)}
                >
                  + Add to Trip
                </button>
              </div>
            </div>

            <p className="modal-desc-summary">
              {description || `${name} is a majestic destination in ${state}, celebrated for its rich culture, breathtaking scenery, and memorable adventures.`}
            </p>
          </div>
        </div>

        {/* Tab Navigation matching Reference Panel 5 */}
        <div className="modal-nav-tabs" role="tablist">
          <button
            type="button"
            className={`modal-tab-pill ${activeModalTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveModalTab('overview')}
            role="tab"
          >
            Overview
          </button>
          <button
            type="button"
            className={`modal-tab-pill ${activeModalTab === 'things-to-do' ? 'active' : ''}`}
            onClick={() => setActiveModalTab('things-to-do')}
            role="tab"
          >
            Things to Do
          </button>
          <button
            type="button"
            className={`modal-tab-pill ${activeModalTab === 'stay' ? 'active' : ''}`}
            onClick={() => setActiveModalTab('stay')}
            role="tab"
          >
            Stay
          </button>
          <button
            type="button"
            className={`modal-tab-pill ${activeModalTab === 'food' ? 'active' : ''}`}
            onClick={() => setActiveModalTab('food')}
            role="tab"
          >
            Food
          </button>
          <button
            type="button"
            className={`modal-tab-pill ${activeModalTab === 'best-time' ? 'active' : ''}`}
            onClick={() => setActiveModalTab('best-time')}
            role="tab"
          >
            Best Time
          </button>
          <button
            type="button"
            className={`modal-tab-pill ${activeModalTab === 'how-to-reach' ? 'active' : ''}`}
            onClick={() => setActiveModalTab('how-to-reach')}
            role="tab"
          >
            How to Reach
          </button>
        </div>

        {/* Quick Info Cards Row matching Reference Panel 5 */}
        <div className="modal-quick-stats-row">
          <div className="stat-card-box">
            <span className="stat-icon-emoji">📅</span>
            <div className="stat-card-info">
              <span className="stat-card-label">Best Time</span>
              <strong className="stat-card-val">{bestTimeToVisit}</strong>
            </div>
          </div>

          <div className="stat-card-box">
            <span className="stat-icon-emoji">⏱️</span>
            <div className="stat-card-info">
              <span className="stat-card-label">Ideal Duration</span>
              <strong className="stat-card-val">{recommendedDurationDays} - 5 Days</strong>
            </div>
          </div>

          <div className="stat-card-box">
            <span className="stat-icon-emoji">💰</span>
            <div className="stat-card-info">
              <span className="stat-card-label">Budget Range</span>
              <strong className="stat-card-val">~{formatINR(dailyTotal)}/day</strong>
            </div>
          </div>
        </div>

        {/* Dynamic Tab Body */}
        <div className="modal-tab-content-area">
          {activeModalTab === 'overview' && (
            <div className="tab-pane-content">
              <div className="modal-section-block">
                <h4 className="section-block-title">About {name}</h4>
                <p className="section-block-desc">{description || tagline}</p>
              </div>

              {/* Daily Budget Breakdown */}
              <div className="modal-budget-breakdown-card">
                <div className="budget-breakdown-header">
                  <h4 className="section-block-title">Daily Budget Breakdown</h4>
                  <span className="budget-est-badge">Illustrative estimates</span>
                </div>
                <div className="budget-grid-items">
                  <div className="budget-stat-item">
                    <span className="budget-item-lbl">Stay (per room)</span>
                    <strong className="budget-item-num">{formatINR(estimatedDailyBudgetINR.accommodation || 2400)}</strong>
                  </div>
                  <div className="budget-stat-item">
                    <span className="budget-item-lbl">Food & Dining</span>
                    <strong className="budget-item-num">{formatINR(estimatedDailyBudgetINR.food || 1200)}</strong>
                  </div>
                  <div className="budget-stat-item">
                    <span className="budget-item-lbl">Local Transport</span>
                    <strong className="budget-item-num">{formatINR(estimatedDailyBudgetINR.transport || 800)}</strong>
                  </div>
                  <div className="budget-stat-item">
                    <span className="budget-item-lbl">Sights & Activities</span>
                    <strong className="budget-item-num">{formatINR(estimatedDailyBudgetINR.tickets || 600)}</strong>
                  </div>
                </div>
              </div>

              <div className="modal-cta-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleBookStay}
                >
                  Book Stay Demo →
                </button>
              </div>
            </div>
          )}

          {activeModalTab === 'things-to-do' && (
            <div className="tab-pane-content">
              <h4 className="section-block-title">Top Attractions & Experiences ({attractions.length})</h4>
              <div className="attractions-cards-grid">
                {attractions.map((attr) => (
                  <div key={attr.id} className="modal-attraction-card">
                    <div className="attr-top-row">
                      <h5 className="attr-title">{attr.name}</h5>
                      <span className="attr-cost-badge">
                        {attr.costINR > 0 ? formatINR(attr.costINR) : 'Free Entry'}
                      </span>
                    </div>
                    <div className="attr-meta-row">
                      <span>⏱️ {formatDuration(attr.durationMinutes)}</span>
                      {attr.openingHours && <span>🕒 {attr.openingHours}</span>}
                    </div>
                    {attr.accessibilityNotes && (
                      <p className="attr-accessibility-note">♿ {attr.accessibilityNotes}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeModalTab === 'stay' && (
            <div className="tab-pane-content">
              <h4 className="section-block-title">Accommodation Options in {name}</h4>
              <div className="stay-options-grid">
                <div className="stay-option-card">
                  <span className="stay-type-badge">Boutique / Resort</span>
                  <h5>The Himalayan Retreat</h5>
                  <p>Mountain views, fireplace, local wooden architecture & private balconies.</p>
                  <span className="stay-price">From ₹4,500/night</span>
                  <button type="button" className="btn btn-primary btn-sm mt-3" onClick={handleBookStay}>
                    Request Demo Booking →
                  </button>
                </div>
                <div className="stay-option-card">
                  <span className="stay-type-badge">Heritage / Homestay</span>
                  <h5>Pine Valley Heritage Lodge</h5>
                  <p>Cozy traditional wood-and-stone lodge surrounded by apple orchards.</p>
                  <span className="stay-price">From ₹2,800/night</span>
                  <button type="button" className="btn btn-secondary btn-sm mt-3" onClick={handleBookStay}>
                    Request Demo Booking →
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeModalTab === 'food' && (
            <div className="tab-pane-content">
              <h4 className="section-block-title">Authentic Local Delicacies</h4>
              <div className="local-foods-grid">
                {localFood.map((food, i) => (
                  <div key={i} className="local-food-pill">
                    <span className="food-icon">🍲</span>
                    <span className="food-title">{food}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeModalTab === 'best-time' && (
            <div className="tab-pane-content">
              <h4 className="section-block-title">When to Visit {name}</h4>
              <p className="section-block-desc">
                <strong>Peak Season:</strong> {bestTimeToVisit}. Clear skies, comfortable temperatures, and ideal conditions for outdoor exploration.
              </p>
              <div className="travel-tips-card">
                <h5 className="tips-title">💡 Local Traveler Tips</h5>
                <ul className="tips-bullet-list">
                  {travelTips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeModalTab === 'how-to-reach' && (
            <div className="tab-pane-content">
              <h4 className="section-block-title">How to Reach {name}</h4>
              <p className="section-block-desc">{howToReach}</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  onClose();
                  navigate(`/map?focus=${id}`);
                }}
              >
                🗺️ View on Interactive Map
              </button>
            </div>
          )}

          {/* Reviews Section */}
          <div className="modal-reviews-wrap">
            <ReviewSection destinationId={id} destinationName={name} />
          </div>
        </div>
      </div>
    </div>
  );
}
