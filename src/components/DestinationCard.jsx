/**
 * Minimalist Photographic Destination Card for TravelTales
 * Faithfully matches visual reference image:
 * Edge-to-edge photo, top-left star rating badge, top-right heart favorite toggle,
 * dark gradient bottom overlay with destination name, state, daily price, and circular arrow button.
 */

import { useState } from 'react';
import { useTravel } from '../context/travelContextBase.js';
import { formatINR } from '../utils/format.js';
import './DestinationCard.css';

export default function DestinationCard({ destination, onSelect, onAddToTrip }) {
  const { isFavorite, toggleFavorite } = useTravel();
  const [imgError, setImgError] = useState(false);

  if (!destination) return null;

  const {
    id,
    name,
    state,
    rating = 4.6,
    image,
    estimatedDailyBudgetINR = {}
  } = destination;

  const favorited = isFavorite(id);
  const dailyTotal = estimatedDailyBudgetINR.total || 3500;

  const handleCardClick = () => {
    if (onSelect) onSelect(destination);
  };

  const handleActionClick = (e) => {
    e.stopPropagation();
    if (onSelect) {
      onSelect(destination);
    } else if (onAddToTrip) {
      onAddToTrip(destination);
    }
  };

  return (
    <article
      className="dest-card"
      tabIndex={0}
      role="button"
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      aria-label={`${name}, ${state}`}
    >
      <div className="dest-card-media">
        {!imgError && image ? (
          <img
            src={image}
            alt={`Scenic view of ${name}, ${state}`}
            className="dest-card-img"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="dest-img-fallback">
            <span className="fallback-city">{name}</span>
            <span className="fallback-state">{state}</span>
          </div>
        )}

        {/* Ambient Dark Gradient Bottom Overlay */}
        <div className="dest-card-overlay-gradient" />

        {/* Top-Left Rating Badge matching Reference */}
        <div className="dest-card-rating-badge">
          <span className="rating-star-icon">★</span>
          <span className="rating-num-val">{rating}</span>
        </div>

        {/* Top-Right Circular Heart Button matching Reference */}
        <button
          type="button"
          className={`dest-heart-circle-btn ${favorited ? 'favorited' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(id);
          }}
          aria-label={favorited ? `Remove ${name} from favorites` : `Save ${name} to favorites`}
          aria-pressed={favorited}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill={favorited ? '#F43F5E' : 'rgba(0,0,0,0.2)'}
            stroke={favorited ? '#F43F5E' : '#FFFFFF'}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        {/* Bottom Content Overlay matching Reference */}
        <div className="dest-card-bottom-info">
          <div className="dest-meta-block">
            <h3 className="dest-title-text">{name}</h3>
            <span className="dest-state-text">{state}</span>
            <div className="dest-price-tag">
              {formatINR(dailyTotal)}<span className="dest-price-unit">/day</span>
            </div>
          </div>

          {/* Circular Action Button matching Reference */}
          <button
            type="button"
            className="dest-arrow-circle-btn"
            onClick={handleActionClick}
            title={`View ${name} details`}
            aria-label={`View ${name} details`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
