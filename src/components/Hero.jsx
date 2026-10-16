/**
 * Cinematic Dark Hero Component for TravelTales
 * Minimalist luxury travel-tech aesthetic
 * Editorial typography, dark glass search bar, layered depth, and honest metrics
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Hero.css';

export default function Hero() {
  const [searchQuery, setSearchQuery] = useState('');
  const [imageError, setImageError] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/destinations?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/destinations');
    }
  };

  const handleCategoryClick = (catName) => {
    navigate(`/destinations?category=${encodeURIComponent(catName)}`);
  };

  return (
    <section className="hero-section" aria-label="Welcome to TravelTales">
      {/* Cinematic Background Media with Depth Overlay */}
      <div className="hero-background-media">
        {!imageError ? (
          <img
            src="https://images.unsplash.com/photo-1502784444187-359ac186c5bb?w=1920&q=85&auto=format&fit=crop"
            alt="Dramatic snow-capped mountain ridge with cozy warm illuminated alpine chalet"
            className="hero-bg-img"
            loading="eager"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="hero-fallback-bg" />
        )}
        <div className="hero-gradient-overlay" />
        <div className="hero-ambient-glow" />
      </div>

      <div className="container hero-container">
        {/* Left Column: Headline, Search & Categories */}
        <div className="hero-content-col">
          {/* Editorial Kicker */}
          <div className="hero-kicker-text">
            DISCOVER • PLAN • EXPLORE
          </div>

          {/* Oversized Reference Headline */}
          <h1 className="hero-headline">
            Stories in <br />
            <span className="hero-highlight-lime">Every</span>{' '}
            <span className="hero-highlight-lavender">Destination</span>
          </h1>

          <p className="hero-subheading">
            Explore India's breathtaking landscapes, rich heritage, vibrant cultures, and unforgettable experiences.
          </p>

          {/* White Pill Search Bar matching Reference */}
          <form className="hero-white-search-bar" onSubmit={handleSearchSubmit} role="search">
            <input
              type="text"
              className="hero-search-input"
              placeholder="Search destinations (e.g. Manali, Jaipur, Goa...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search destinations"
            />
            <button type="submit" className="hero-search-circle-btn" aria-label="Submit search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B0F19" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </form>

          {/* Reference Category Pills */}
          <div className="hero-category-pills-row" aria-label="Quick Categories">
            <button type="button" onClick={() => handleCategoryClick('Mountains')} className="hero-cat-pill">
              <span className="cat-pill-icon">🏔️</span>
              <span>Mountains</span>
            </button>
            <button type="button" onClick={() => handleCategoryClick('Beaches')} className="hero-cat-pill">
              <span className="cat-pill-icon">🏖️</span>
              <span>Beaches</span>
            </button>
            <button type="button" onClick={() => handleCategoryClick('Heritage')} className="hero-cat-pill">
              <span className="cat-pill-icon">🏛️</span>
              <span>Heritage</span>
            </button>
            <button type="button" onClick={() => handleCategoryClick('Adventure')} className="hero-cat-pill">
              <span className="cat-pill-icon">🧗</span>
              <span>Adventure</span>
            </button>
            <button type="button" onClick={() => handleCategoryClick('Wildlife')} className="hero-cat-pill">
              <span className="cat-pill-icon">🐅</span>
              <span>Wildlife</span>
            </button>
            <button type="button" onClick={() => handleCategoryClick('Cities')} className="hero-cat-pill">
              <span className="cat-pill-icon">🏙️</span>
              <span>Cities</span>
            </button>
          </div>
        </div>

        {/* Right Floating Accents: Watermark script & Watch Video pill */}
        <div className="hero-floating-col">
          <div className="hero-script-watermark">
            Find Places <br />
            <span>Create Memories</span>
          </div>

          <button
            type="button"
            className="hero-video-pill-btn"
            onClick={() => navigate('/destinations')}
            aria-label="Watch Video Preview"
          >
            <span className="video-play-circle">▶</span>
            <span>Watch Video</span>
          </button>
        </div>
      </div>
    </section>
  );
}
