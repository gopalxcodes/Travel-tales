/**
 * Saved Trips & Favourites Page (Feature 5)
 * Sections: Favourite Destinations, Saved Multi-Day Trips, and Demo Booking Requests.
 * Survives page reloads via namespaced localStorage.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTravel } from '../context/travelContextBase.js';
import { DESTINATIONS } from '../data/destinations.js';
import DestinationCard from '../components/DestinationCard.jsx';
import DestinationModal from '../components/DestinationModal.jsx';
import ExportModal from '../components/ExportModal.jsx';
import { formatINR } from '../utils/format.js';
import { calculateTripBudget } from '../utils/budget.js';
import './SavedPage.css';

export default function SavedPage() {
  const navigate = useNavigate();
  const {
    favorites,
    savedTrips,
    demoBookings,
    loadTrip,
    deleteTrip,
    duplicateTrip,
    updateActiveTrip,
    activeTrip,
    showToast
  } = useTravel();

  const [activeTab, setActiveTab] = useState('trips'); // 'trips', 'favorites', 'bookings'
  const [selectedDestModal, setSelectedDestModal] = useState(null);
  const [exportTripCandidate, setExportTripCandidate] = useState(null);

  // Filter favorite destination objects
  const favoritedDestinations = DESTINATIONS.filter((d) => favorites.includes(d.id));

  const handleOpenTrip = (tripId) => {
    if (loadTrip(tripId)) {
      navigate('/planner');
    }
  };

  const handleDeleteWithConfirm = (trip) => {
    if (window.confirm(`Are you sure you want to delete the trip "${trip.name}"?`)) {
      deleteTrip(trip.id);
    }
  };

  const handleAddToActiveTrip = (dest) => {
    const existing = activeTrip.destinations || [];
    if (existing.some((d) => d.id === dest.id)) {
      showToast(`${dest.name} is already in your active trip.`, 'info');
      navigate('/planner');
      return;
    }
    updateActiveTrip({ destinations: [...existing, dest] });
    showToast(`Added ${dest.name} to active trip!`, 'success');
    navigate('/planner');
  };

  return (
    <div className="saved-page container">
      {/* Header */}
      <div className="saved-page-header">
        <div>
          <span className="section-kicker">Local Device Storage</span>
          <h1 className="saved-page-title">Saved Itineraries & Favourites</h1>
          <p className="saved-page-subtitle">
            All your curated trips, favorite destinations, and demo booking records remain securely saved on this device.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="saved-tabs-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'trips'}
          className={`saved-tab-btn ${activeTab === 'trips' ? 'active' : ''}`}
          onClick={() => setActiveTab('trips')}
        >
          🗺️ Saved Trips ({savedTrips.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'favorites'}
          className={`saved-tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
          onClick={() => setActiveTab('favorites')}
        >
          ❤️ Favourites ({favoritedDestinations.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'bookings'}
          className={`saved-tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
          onClick={() => setActiveTab('bookings')}
        >
          📋 Demo Bookings ({demoBookings.length})
        </button>
      </div>

      {/* Section 1: Saved Trips */}
      {activeTab === 'trips' && (
        <section className="saved-section" aria-label="Saved Trip Plans">
          {savedTrips.length > 0 ? (
            <div className="saved-trips-grid">
              {savedTrips.map((trip) => {
                const allActivities = (trip.days || []).flatMap((d) => d.activities || []);
                const budget = calculateTripBudget({
                  destinations: trip.destinations || [],
                  daysCount: trip.days?.length || 1,
                  travellers: trip.travellers || 2,
                  activities: allActivities
                });

                const destNames = (trip.destinations || []).map((d) => d.name).join(', ') || 'No cities selected';

                return (
                  <div key={trip.id} className="saved-trip-card">
                    <div className="saved-trip-card-top">
                      <div className="saved-trip-title-wrap">
                        <h4 className="saved-trip-name">{trip.name}</h4>
                        <span className="saved-trip-cities">📍 {destNames}</span>
                      </div>
                      <span className="saved-trip-budget-tag">
                        {formatINR(budget.grandTotal)}
                        <span className="budget-sub-tag">est. total</span>
                      </span>
                    </div>

                    <div className="saved-trip-meta-row">
                      <span>🗓️ {trip.startDate} to {trip.endDate} ({trip.days?.length || 0} Days)</span>
                      <span>👥 {trip.travellers || 2} Travellers</span>
                      <span>⚡ {allActivities.length} Activities</span>
                    </div>

                    <div className="saved-trip-actions-row">
                      <button
                        type="button"
                        className="btn btn-emerald btn-sm"
                        onClick={() => handleOpenTrip(trip.id)}
                      >
                        ✏️ Open & Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => duplicateTrip(trip.id)}
                        title="Create a copy of this trip"
                      >
                        📋 Duplicate
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setExportTripCandidate(trip)}
                        title="Export Itinerary"
                      >
                        📄 Export
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm btn-delete-trip"
                        onClick={() => handleDeleteWithConfirm(trip)}
                        title="Delete trip plan"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="saved-empty-box">
              <span className="empty-icon">🗺️</span>
              <h3>No saved trips yet</h3>
              <p>Build your first day-by-day itinerary with our interactive planner and save it here.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/planner')}
              >
                Plan a Trip Now
              </button>
            </div>
          )}
        </section>
      )}

      {/* Section 2: Favourites */}
      {activeTab === 'favorites' && (
        <section className="saved-section" aria-label="Favourite Destinations">
          {favoritedDestinations.length > 0 ? (
            <div className="destinations-grid">
              {favoritedDestinations.map((dest) => (
                <DestinationCard
                  key={dest.id}
                  destination={dest}
                  onSelect={(d) => setSelectedDestModal(d)}
                  onAddToTrip={handleAddToActiveTrip}
                />
              ))}
            </div>
          ) : (
            <div className="saved-empty-box">
              <span className="empty-icon">🤍</span>
              <h3>No favourite destinations saved</h3>
              <p>Tap the heart icon on any destination card while exploring to bookmark your top travel goals.</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/destinations')}
              >
                Explore Destinations
              </button>
            </div>
          )}
        </section>
      )}

      {/* Section 3: Demo Bookings */}
      {activeTab === 'bookings' && (
        <section className="saved-section" aria-label="Demo Booking Requests">
          <div className="booking-demo-banner">
            <span className="banner-icon">ℹ️</span>
            <div>
              <strong>Demonstration Records Only:</strong> TravelTales has no live hotel or airline inventory. No actual reservations are created and no financial transactions are processed.
            </div>
          </div>

          {demoBookings.length > 0 ? (
            <div className="bookings-grid">
              {demoBookings.map((b) => (
                <div key={b.id} className="booking-record-card">
                  <div className="booking-record-header">
                    <span className="badge badge-demo-request">Demo Request</span>
                    <span className="booking-ref-id">{b.id}</span>
                  </div>

                  <h4 className="booking-dest-title">{b.destinationName}</h4>

                  <div className="booking-meta-list">
                    <p><strong>Dates / Season:</strong> {b.dates || 'Flexible'}</p>
                    <p><strong>Travellers:</strong> {b.travellers || 2} persons</p>
                    <p><strong>Stay Preference:</strong> {b.stayType || 'Standard 3-Star'}</p>
                    <p><strong>Contact:</strong> {b.contactName} ({b.contactEmail})</p>
                    <p className="booking-date-stamp">
                      Recorded: {new Date(b.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="saved-empty-box">
              <span className="empty-icon">📋</span>
              <h3>No demo booking requests recorded</h3>
              <p>Test out the full multi-step booking enquiry form without entering any real payments.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/booking')}
              >
                Try Demo Booking Flow
              </button>
            </div>
          )}
        </section>
      )}

      {/* Destination Modal */}
      {selectedDestModal && (
        <DestinationModal
          destination={selectedDestModal}
          onClose={() => setSelectedDestModal(null)}
          onAddToTrip={handleAddToActiveTrip}
        />
      )}

      {/* Export Modal */}
      {exportTripCandidate && (
        <ExportModal
          trip={exportTripCandidate}
          onClose={() => setExportTripCandidate(null)}
        />
      )}
    </div>
  );
}
