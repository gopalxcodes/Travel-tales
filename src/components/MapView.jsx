/**
 * Interactive Leaflet Map Component (Feature 4)
 * Matches reference layout:
 * - Category filter bar across the top
 * - Left sidebar with Destinations count, live search, and compact card items with thumbnails and chevron
 * - Right dark map with custom pins and floating preview card featuring bright lime "View Details →" CTA
 */

import { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import { DESTINATIONS, ALL_CATEGORIES } from '../data/destinations.js';
import { formatINR } from '../utils/format.js';
import './MapView.css';

export default function MapView({ initialFocusId, onAddToTrip, onSelect }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersGroupRef = useRef(null);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [activeDestination, setActiveDestination] = useState(
    DESTINATIONS.find((d) => d.id === initialFocusId) || DESTINATIONS[0]
  );
  const [showPreviewCard, setShowPreviewCard] = useState(true);
  const [mapError, setMapError] = useState(false);

  // Filtered destinations
  const visibleDestinations = useMemo(() => {
    return DESTINATIONS.filter((d) => {
      if (selectedCategory !== 'all' && !d.categories.includes(selectedCategory)) {
        return false;
      }
      if (sidebarSearch.trim()) {
        const q = sidebarSearch.toLowerCase();
        return d.name.toLowerCase().includes(q) || d.state.toLowerCase().includes(q);
      }
      return true;
    });
  }, [selectedCategory, sidebarSearch]);

  // Initialize Leaflet Map with Dark Tiles
  useEffect(() => {
    if (!mapContainerRef.current) return;

    try {
      if (!mapInstanceRef.current) {
        // Center around North-Central India initially
        const map = L.map(mapContainerRef.current, {
          center: [26.9124, 75.7873], // Centered around Jaipur/North India
          zoom: 5.5,
          scrollWheelZoom: true
        });

        // Standard OpenStreetMap tile provider (no API key required)
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
        }).addTo(map);

        const markersGroup = L.featureGroup().addTo(map);
        markersGroupRef.current = markersGroup;
        mapInstanceRef.current = map;

        // Invalidate size once rendered
        setTimeout(() => {
          map.invalidateSize();
        }, 300);
      }
    } catch (err) {
      console.error('[TravelTales Map] Error initializing map:', err);
      setTimeout(() => setMapError(true), 0);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Sync Markers when destinations or categories change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = markersGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    visibleDestinations.forEach((dest) => {
      const isSelected = activeDestination?.id === dest.id;

      // Custom Pin Marker matching reference
      const customIcon = L.divIcon({
        className: 'custom-map-marker-pin',
        html: `
          <div class="map-marker-teardrop ${isSelected ? 'marker-selected' : ''}">
            <div class="marker-inner-dot"></div>
          </div>
        `,
        iconSize: [32, 38],
        iconAnchor: [16, 38],
        popupAnchor: [0, -36]
      });

      const marker = L.marker([dest.lat, dest.lng], { icon: customIcon });

      marker.on('click', () => {
        setActiveDestination(dest);
        setShowPreviewCard(true);
      });

      group.addLayer(marker);
    });

    if (visibleDestinations.length > 0 && group.getBounds().isValid()) {
      map.fitBounds(group.getBounds(), { padding: [40, 40], maxZoom: 7 });
    }
  }, [visibleDestinations, activeDestination]);

  // Focus specific destination when clicked from sidebar list
  const handleSelectFromList = (dest) => {
    setActiveDestination(dest);
    setShowPreviewCard(true);
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo([dest.lat, dest.lng], 9, { duration: 1.2 });
    }
  };

  const handleFitAll = () => {
    const map = mapInstanceRef.current;
    const group = markersGroupRef.current;
    if (map && group && group.getBounds().isValid()) {
      map.fitBounds(group.getBounds(), { padding: [40, 40], maxZoom: 7 });
    }
  };

  return (
    <div className="map-view-wrapper">
      {/* Top Map Category Filter Bar matching Reference */}
      <div className="map-top-filter-bar">
        <div className="map-category-pills">
          <button
            type="button"
            className={`map-cat-pill ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            All
          </button>
          {ALL_CATEGORIES.slice(0, 6).map((cat) => (
            <button
              type="button"
              key={cat}
              className={`map-cat-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="map-fit-bounds-btn"
          onClick={handleFitAll}
          title="Reset map zoom to view all pins"
        >
          🔍 Fit All
        </button>
      </div>

      {/* Main Map Interactive Split View */}
      <div className="map-interactive-layout">
        {/* Left Sidebar: Destinations List matching Reference */}
        <div className="map-destinations-sidebar">
          <div className="sidebar-header-row">
            <h4 className="sidebar-title">Destinations ({visibleDestinations.length})</h4>
          </div>

          {/* Search on map input */}
          <div className="sidebar-search-box">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              className="sidebar-search-field"
              placeholder="Search on map..."
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
              aria-label="Search destinations on map"
            />
          </div>

          {/* Destination Item Cards */}
          <div className="sidebar-dest-list">
            {visibleDestinations.map((d) => {
              const isSelected = activeDestination?.id === d.id;
              const rate = d.estimatedDailyBudgetINR?.total || 3500;
              return (
                <div
                  key={d.id}
                  className={`sidebar-dest-card ${isSelected ? 'active-card' : ''}`}
                  onClick={() => handleSelectFromList(d)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => e.key === 'Enter' && handleSelectFromList(d)}
                  aria-label={`${d.name}, ${d.state}`}
                >
                  <img
                    src={d.image}
                    alt={d.name}
                    className="sidebar-card-thumb"
                    loading="lazy"
                  />
                  <div className="sidebar-card-info">
                    <span className="sidebar-card-name">{d.name}</span>
                    <span className="sidebar-card-state">{d.state}</span>
                    <span className="sidebar-card-rate">{formatINR(rate)}/day</span>
                  </div>
                  <span className="sidebar-card-chevron">›</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Map Canvas with Floating Preview Card */}
        <div className="map-canvas-container">
          {mapError ? (
            <div className="map-fallback-box">
              <span className="fallback-icon">🗺️</span>
              <h4>Map Tile Service Unavailable</h4>
              <p>We couldn't connect to OpenStreetMap tile servers. You can still browse all destinations in the side panel.</p>
            </div>
          ) : (
            <div ref={mapContainerRef} className="leaflet-actual-map" />
          )}

          {/* Floating Selected Destination Preview Card matching Reference Panel 3 */}
          {activeDestination && showPreviewCard && (
            <div className="map-floating-preview-card" aria-label="Destination Preview">
              <button
                type="button"
                className="preview-close-btn"
                onClick={() => setShowPreviewCard(false)}
                aria-label="Dismiss destination preview"
              >
                ✕
              </button>

              <div className="preview-image-wrap">
                <img
                  src={activeDestination.image}
                  alt={activeDestination.name}
                  className="preview-img"
                />
                <span className="preview-rating-chip">★ {activeDestination.rating || '4.6'}</span>
              </div>

              <div className="preview-content-body">
                <h5 className="preview-title">{activeDestination.name}</h5>
                <span className="preview-subtitle">{activeDestination.state}</span>

                <div className="preview-price-pills">
                  <span className="preview-pill">
                    {formatINR(activeDestination.estimatedDailyBudgetINR?.total || 5000)}/day
                  </span>
                  <span className="preview-pill preview-pill-accent">
                    {formatINR((activeDestination.estimatedDailyBudgetINR?.total || 5000) * 2)}/stay
                  </span>
                </div>

                {/* Bright Lime CTA Button matching Reference */}
                <button
                  type="button"
                  className="preview-lime-btn"
                  onClick={() => onSelect && onSelect(activeDestination)}
                >
                  View Details →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
