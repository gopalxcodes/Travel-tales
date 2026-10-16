/**
 * Destination Discovery Page (Feature 2)
 * Live search, multi-select category chips, budget tiers, duration filters, sorting,
 * and empty states.
 */

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import DestinationCard from '../components/DestinationCard.jsx';
import DestinationModal from '../components/DestinationModal.jsx';
import { DESTINATIONS, ALL_CATEGORIES } from '../data/destinations.js';
import { useTravel } from '../context/travelContextBase.js';
import './DestinationsPage.css';

export default function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { updateActiveTrip, activeTrip, showToast } = useTravel();

  // URL state synchronization
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || '';

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [selectedCategories, setSelectedCategories] = useState(
    initialCategory ? [initialCategory] : []
  );
  const [selectedBudgetTier, setSelectedBudgetTier] = useState('all'); // 'all', 'Budget', 'Mid-range', 'Premium'
  const [selectedDuration, setSelectedDuration] = useState('all'); // 'all', '1', '2-3', '4+'
  const [sortBy, setSortBy] = useState('recommended'); // 'recommended', 'name', 'budget-low', 'budget-high', 'duration'
  const [selectedModalDest, setSelectedModalDest] = useState(null);

  // Debounce search input (200ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Toggle Category selection
  const handleToggleCategory = (cat) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setDebouncedQuery('');
    setSelectedCategories([]);
    setSelectedBudgetTier('all');
    setSelectedDuration('all');
    setSortBy('recommended');
    setSearchParams({});
  };

  const handleAddToTrip = (dest) => {
    const existingDests = activeTrip.destinations || [];
    if (existingDests.some((d) => d.id === dest.id)) {
      showToast(`${dest.name} is already in your trip!`, 'info');
      navigate('/planner');
      return;
    }
    updateActiveTrip({
      destinations: [...existingDests, dest]
    });
    showToast(`Added ${dest.name} to your trip plan!`, 'success');
    navigate('/planner');
  };

  // Filter and sort logic
  const filteredDestinations = useMemo(() => {
    return DESTINATIONS.filter((dest) => {
      // 1. Text Search (Name, State, Tagline, or Attractions)
      if (debouncedQuery.trim()) {
        const q = debouncedQuery.toLowerCase();
        const matchesName = dest.name.toLowerCase().includes(q);
        const matchesState = dest.state.toLowerCase().includes(q);
        const matchesTagline = dest.tagline.toLowerCase().includes(q);
        const matchesAttraction = (dest.attractions || []).some((a) =>
          a.name.toLowerCase().includes(q)
        );

        if (!matchesName && !matchesState && !matchesTagline && !matchesAttraction) {
          return false;
        }
      }

      // 2. Category Filter (multi-select OR match)
      if (selectedCategories.length > 0) {
        const hasCategory = dest.categories.some((c) => selectedCategories.includes(c));
        if (!hasCategory) return false;
      }

      // 3. Budget Tier Filter
      if (selectedBudgetTier !== 'all') {
        if (dest.budgetTier.toLowerCase() !== selectedBudgetTier.toLowerCase()) {
          return false;
        }
      }

      // 4. Duration Filter
      if (selectedDuration !== 'all') {
        const d = dest.recommendedDurationDays;
        if (selectedDuration === '1' && d !== 1) return false;
        if (selectedDuration === '2-3' && (d < 2 || d > 3)) return false;
        if (selectedDuration === '4+' && d < 4) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'budget-low') {
        return (a.estimatedDailyBudgetINR?.total || 0) - (b.estimatedDailyBudgetINR?.total || 0);
      }
      if (sortBy === 'budget-high') {
        return (b.estimatedDailyBudgetINR?.total || 0) - (a.estimatedDailyBudgetINR?.total || 0);
      }
      if (sortBy === 'duration') {
        return a.recommendedDurationDays - b.recommendedDurationDays;
      }
      return 0; // Default recommended order
    });
  }, [debouncedQuery, selectedCategories, selectedBudgetTier, selectedDuration, sortBy]);

  const hasActiveFilters =
    debouncedQuery.trim() !== '' ||
    selectedCategories.length > 0 ||
    selectedBudgetTier !== 'all' ||
    selectedDuration !== 'all';

  return (
    <div className="destinations-page container">
      {/* Page Header */}
      <div className="destinations-page-header">
        <div>
          <span className="section-kicker">Local Tourism Explorer</span>
          <h1 className="destinations-page-title">Explore Indian Destinations</h1>
          <p className="destinations-page-subtitle">
            Find the perfect destination across spiritual riverbanks, majestic heritage forts, and mountain river rapids.
          </p>
        </div>
        <div className="dest-estimate-banner">
          <span className="estimate-badge-icon">ℹ️</span>
          <span>All costs shown are <strong>illustrative estimates</strong>, not live booking prices.</span>
        </div>
      </div>

      {/* Filter and Search Bar Section matching Reference */}
      <div className="discovery-filter-card">
        {/* Search Input & Sort Dropdown Row */}
        <div className="discovery-search-row">
          <div className="discovery-search-input-wrap">
            <svg className="search-icon-svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              className="discovery-search-input"
              placeholder="Search destinations, activities, or places..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Filter destinations"
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search text"
              >
                ✕
              </button>
            )}
          </div>

          <div className="discovery-sort-wrap">
            <label htmlFor="sortBySelect" className="visually-hidden">Sort by</label>
            <select
              id="sortBySelect"
              className="discovery-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="recommended">Sort by: Popular ▾</option>
              <option value="name">Sort by: Name (A-Z)</option>
              <option value="budget-low">Sort by: Price (Low to High)</option>
              <option value="budget-high">Sort by: Price (High to Low)</option>
              <option value="duration">Sort by: Duration</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills Row matching Reference */}
        <div className="filter-chips-row">
          <button
            type="button"
            className={`filter-chip ${selectedCategories.length === 0 ? 'selected-all' : ''}`}
            onClick={() => setSelectedCategories([])}
            aria-pressed={selectedCategories.length === 0}
          >
            All
          </button>
          {ALL_CATEGORIES.map((cat) => {
            const isSelected = selectedCategories.includes(cat);
            return (
              <button
                type="button"
                key={cat}
                className={`filter-chip ${isSelected ? 'selected' : ''}`}
                onClick={() => handleToggleCategory(cat)}
                aria-pressed={isSelected}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Dropdowns Row: Budget, Duration, Sort */}
        <div className="filter-dropdowns-row">
          <div className="filter-select-group">
            <label htmlFor="budgetTierSelect" className="select-label">Budget Tier:</label>
            <select
              id="budgetTierSelect"
              className="filter-select"
              value={selectedBudgetTier}
              onChange={(e) => setSelectedBudgetTier(e.target.value)}
            >
              <option value="all">All Tiers</option>
              <option value="Budget">Budget (&lt; ₹3,500/day)</option>
              <option value="Mid-range">Mid-range (₹3,500 - ₹6,500/day)</option>
              <option value="Premium">Premium (&gt; ₹6,500/day)</option>
            </select>
          </div>

          <div className="filter-select-group">
            <label htmlFor="durationSelect" className="select-label">Duration:</label>
            <select
              id="durationSelect"
              className="filter-select"
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(e.target.value)}
            >
              <option value="all">All Durations</option>
              <option value="1">Day Trips (1 Day)</option>
              <option value="2-3">Weekend Getaway (2 - 3 Days)</option>
              <option value="4+">Extended Tour (4+ Days)</option>
            </select>
          </div>

          <div className="filter-select-group">
            <label htmlFor="sortBySelect" className="select-label">Sort By:</label>
            <select
              id="sortBySelect"
              className="filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="recommended">Featured / Recommended</option>
              <option value="name">Name (A to Z)</option>
              <option value="budget-low">Estimated Budget: Low to High</option>
              <option value="budget-high">Estimated Budget: High to Low</option>
              <option value="duration">Duration: Short to Long</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-sm clear-filters-btn"
              onClick={handleClearFilters}
            >
              Reset Filters ↺
            </button>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="results-status-bar">
        <span className="results-count">
          Showing <strong>{filteredDestinations.length}</strong> of {DESTINATIONS.length} destinations
        </span>
      </div>

      {/* Destinations Grid or Empty State */}
      {filteredDestinations.length > 0 ? (
        <div className="destinations-grid">
          {filteredDestinations.map((dest) => (
            <DestinationCard
              key={dest.id}
              destination={dest}
              onSelect={(d) => setSelectedModalDest(d)}
              onAddToTrip={handleAddToTrip}
            />
          ))}
        </div>
      ) : (
        <div className="empty-results-state">
          <div className="empty-state-icon">🧭</div>
          <h3 className="empty-state-title">No destinations matched your criteria</h3>
          <p className="empty-state-desc">
            Try adjusting your search terms, deselecting category filters, or selecting "All Tiers".
          </p>
          <button
            type="button"
            className="btn btn-emerald"
            onClick={handleClearFilters}
          >
            Clear All Filters & Show All
          </button>
        </div>
      )}

      {/* Detail Modal */}
      {selectedModalDest && (
        <DestinationModal
          destination={selectedModalDest}
          onClose={() => setSelectedModalDest(null)}
          onAddToTrip={handleAddToTrip}
        />
      )}
    </div>
  );
}
