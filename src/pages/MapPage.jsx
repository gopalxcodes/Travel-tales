/**
 * Map Explorer Page (Feature 4)
 * Full interactive OpenStreetMap explorer with synchronized side panel
 */

import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import MapView from '../components/MapView.jsx';
import DestinationModal from '../components/DestinationModal.jsx';
import { useTravel } from '../context/travelContextBase.js';
import './MapPage.css';

export default function MapPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const focusId = searchParams.get('focus') || 'jaipur';
  const { updateActiveTrip, activeTrip, showToast } = useTravel();
  const [selectedModalDest, setSelectedModalDest] = useState(null);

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

  return (
    <div className="map-page container">
      <div className="map-page-header">
        <div>
          <span className="section-kicker">Geographic Visualizer</span>
          <h1 className="map-page-title">Interactive Map Explorer</h1>
          <p className="map-page-subtitle">
            Explore heritage temples, Himalayan foothills, and royal desert citadels on OpenStreetMap.
          </p>
        </div>

        <div className="map-osm-notice">
          <span>Map data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors.</span>
        </div>
      </div>

      <MapView
        initialFocusId={focusId}
        onAddToTrip={handleAddToTrip}
        onSelect={(dest) => setSelectedModalDest(dest)}
      />

      {/* Destination Detail Modal */}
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
