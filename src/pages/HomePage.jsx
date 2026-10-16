/**
 * TravelTales Minimalist Dark Landing Page
 * Cinematic Hero, Featured Destinations, Minimalist Category Tiles, Collections & Intelligence Preview
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Hero from '../components/Hero.jsx';
import DestinationCard from '../components/DestinationCard.jsx';
import DestinationModal from '../components/DestinationModal.jsx';
import GlobeVisual from '../components/GlobeVisual.jsx';
import { DESTINATIONS } from '../data/destinations.js';
import { useTravel } from '../context/travelContextBase.js';
import './HomePage.css';

export default function HomePage() {
  const [selectedDestination, setSelectedDestination] = useState(null);
  const navigate = useNavigate();
  const { updateActiveTrip, activeTrip, showToast } = useTravel();

  // Curate 4 reference highlights: Manali, Goa, Jaipur, Darjeeling
  const featuredIds = ['manali', 'goa', 'jaipur', 'darjeeling'];
  const featuredDestinations = DESTINATIONS.filter((d) => featuredIds.includes(d.id));

  const handleAddToTrip = (dest) => {
    const existingDests = activeTrip.destinations || [];
    if (existingDests.some((d) => d.id === dest.id)) {
      showToast(`${dest.name} is already in your active trip plan!`, 'info');
      navigate('/planner');
      return;
    }

    updateActiveTrip({
      destinations: [...existingDests, dest]
    });
    showToast(`Added ${dest.name} to your active trip plan!`, 'success');
    navigate('/planner');
  };

  return (
    <div className="home-page">
      {/* 1. Cinematic Hero Section */}
      <Hero />

      {/* 2. Featured Destinations Showcase matching Reference */}
      <section className="section-featured-light" aria-label="Featured Destinations">
        <div className="container">
          <div className="featured-section-header">
            <div className="featured-header-text">
              <h2 className="featured-title">Featured Destinations</h2>
              <p className="featured-subtitle">
                Handpicked places, curated for unforgettable journeys.
              </p>
            </div>
            <button
              type="button"
              className="featured-view-all-btn"
              onClick={() => navigate('/destinations')}
            >
              View All →
            </button>
          </div>

          <div className="destinations-grid-4col">
            {featuredDestinations.map((dest) => (
              <DestinationCard
                key={dest.id}
                destination={dest}
                onSelect={(d) => setSelectedDestination(d)}
                onAddToTrip={handleAddToTrip}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Explore by Travel Style (Refined Dark Tiles) */}
      <section className="section-categories container" aria-label="Travel Styles">
        <div className="section-header text-center">
          <span className="section-kicker">Travel Styles</span>
          <h2 className="section-title">Designed for How You Travel</h2>
          <p className="section-subtitle">
            Every destination is classified with consistent signature badges, live map indicators, and timeline markers.
          </p>
        </div>

        <div className="categories-tiles-grid">
          <div
            className="category-tile"
            onClick={() => navigate('/destinations?category=Adventure')}
            tabIndex={0}
            role="button"
          >
            <div className="cat-tile-glow cat-glow-adventure" />
            <div className="cat-tile-content">
              <span className="cat-tile-tag">High Intensity</span>
              <h3 className="cat-tile-title">Adventure & Mountain Thrills</h3>
              <p className="cat-tile-desc">River rapids in Rishikesh, high-altitude trekking in Manali, and desert safaris.</p>
              <span className="cat-tile-link">Explore Destinations →</span>
            </div>
          </div>

          <div
            className="category-tile"
            onClick={() => navigate('/destinations?category=Cultural')}
            tabIndex={0}
            role="button"
          >
            <div className="cat-tile-glow cat-glow-cultural" />
            <div className="cat-tile-content">
              <span className="cat-tile-tag">Architecture</span>
              <h3 className="cat-tile-title">Royal Forts & Palaces</h3>
              <p className="cat-tile-desc">Jaipur ramparts, Udaipur lake pavilions, and Jaisalmer sandstone citadel.</p>
              <span className="cat-tile-link">Explore Destinations →</span>
            </div>
          </div>

          <div
            className="category-tile"
            onClick={() => navigate('/destinations?category=Nature')}
            tabIndex={0}
            role="button"
          >
            <div className="cat-tile-glow cat-glow-nature" />
            <div className="cat-tile-content">
              <span className="cat-tile-tag">Scenic</span>
              <h3 className="cat-tile-title">Lakes, Valleys & Forests</h3>
              <p className="cat-tile-desc">Tranquil waters of Lake Pichola, Solang Valley vistas, and pine sanctuaries.</p>
              <span className="cat-tile-link">Explore Destinations →</span>
            </div>
          </div>

          <div
            className="category-tile"
            onClick={() => navigate('/destinations?category=Spiritual')}
            tabIndex={0}
            role="button"
          >
            <div className="cat-tile-glow cat-glow-spiritual" />
            <div className="cat-tile-content">
              <span className="cat-tile-tag">Sacred</span>
              <h3 className="cat-tile-title">Sacred Ghats & Heritage</h3>
              <p className="cat-tile-desc">Ganga Aarti at Dashashwamedh Ghat, Vrindavan parikrama, and Mathura temples.</p>
              <span className="cat-tile-link">Explore Destinations →</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Curated Travel Collections */}
      <section className="section-collections container" aria-label="Curated Collections">
        <div className="section-header">
          <div className="section-header-text">
            <span className="section-kicker">Curated Collections</span>
            <h2 className="section-title">Trending Circuit Journeys</h2>
            <p className="section-subtitle">
              Pre-configured regional combinations ready to import into your interactive planner.
            </p>
          </div>
        </div>

        <div className="collections-grid">
          <div className="collection-card">
            <div className="collection-meta">
              <span className="collection-duration">4 Days • 2 Cities</span>
              <span className="badge badge-adventure">Adventure & Nature</span>
            </div>
            <h3 className="collection-title">Himalayan Foothills & Mountain Ridge</h3>
            <p className="collection-desc">
              Combine white-water river rafting and cliff camping in Rishikesh with mountain vistas in Manali.
            </p>
            <div className="collection-footer">
              <span className="collection-budget">Est. ₹14,500 / person</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => navigate('/planner')}
              >
                Plan Itinerary →
              </button>
            </div>
          </div>

          <div className="collection-card">
            <div className="collection-meta">
              <span className="collection-duration">5 Days • 3 Cities</span>
              <span className="badge badge-cultural">Royal Heritage</span>
            </div>
            <h3 className="collection-title">The Grand Rajasthan Desert Triangle</h3>
            <p className="collection-desc">
              Journey through the pink terracotta palaces of Jaipur, lakeside palaces of Udaipur, and Thar dunes of Jaisalmer.
            </p>
            <div className="collection-footer">
              <span className="collection-budget">Est. ₹19,800 / person</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => navigate('/planner')}
              >
                Plan Itinerary →
              </button>
            </div>
          </div>

          <div className="collection-card">
            <div className="collection-meta">
              <span className="collection-duration">3 Days • 2 Cities</span>
              <span className="badge badge-spiritual">Sacred Riverways</span>
            </div>
            <h3 className="collection-title">Timeless Yamuna Heritage Circuit</h3>
            <p className="collection-desc">
              Immerse in the historic ghats, temple courtyards, and festive culture of Mathura and Vrindavan.
            </p>
            <div className="collection-footer">
              <span className="collection-budget">Est. ₹6,800 / person</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => navigate('/planner')}
              >
                Plan Itinerary →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Trip Planning Feature Preview (Honest Working Tech Showcase) */}
      <section className="section-planner-preview container">
        <div className="planner-preview-card">
          <div className="preview-text-col">
            <span className="section-kicker" style={{ color: 'var(--color-accent-lime)' }}>
              Intelligent Workspace
            </span>
            <h2 className="preview-title">A Travel Planner Engineered for Real Groups</h2>
            <p className="preview-subtitle">
              Unlike static itinerary blogs, TravelTales gives you a living travel workspace with live constraint analysis, dynamic hotel room math, and mathematically exact group debt settlements.
            </p>
            <div className="preview-btn-row">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => navigate('/planner')}
              >
                Open Trip Planner →
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => navigate('/map')}
              >
                Explore Map View
              </button>
            </div>
          </div>
          <div className="preview-graphic-col">
            <GlobeVisual />
            <div className="preview-floating-card">
              <div className="preview-card-header">
                <span className="preview-time">09:30 AM</span>
                <span className="badge badge-cultural">Heritage</span>
              </div>
              <strong>Amber Fort Exploration</strong>
              <span className="preview-subtext">Estimated 150 mins • ₹500 entry</span>
            </div>
            <div className="preview-floating-card card-conflict-active">
              <div className="preview-badge-status status-warning">Conflict Engine Alert</div>
              <strong>Tight Transit Detected</strong>
              <p>Estimated 35m drive exceeds your 15m gap. Quick fix available.</p>
            </div>
            <div className="preview-floating-card card-split-active">
              <div className="preview-badge-status status-success">Paisa-Exact Settlement</div>
              <strong>Zero Drift Debt Matrix</strong>
              <p>Aarav pays Meera ₹1,250 • 0 paise remainder</p>
            </div>
          </div>
        </div>
      </section>

      {/* Destination Detail Modal */}
      {selectedDestination && (
        <DestinationModal
          destination={selectedDestination}
          onClose={() => setSelectedDestination(null)}
          onAddToTrip={handleAddToTrip}
        />
      )}
    </div>
  );
}
