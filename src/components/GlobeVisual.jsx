/**
 * Lightweight Pure CSS 3D Travel Compass & Orbital Visual
 * Adds depth and subtle motion without any heavy 3D libraries (Three.js, etc.)
 * Respects prefers-reduced-motion and touch device performance.
 */

import './GlobeVisual.css';

export default function GlobeVisual() {
  return (
    <div className="travel-globe-3d-wrap" aria-hidden="true">
      <div className="globe-ambient-light" />
      <div className="globe-3d-stage">
        {/* Core sphere core */}
        <div className="globe-core" />

        {/* Orbit Ring 1 (Latitude/Equatorial) */}
        <div className="globe-ring ring-equator">
          <span className="orbital-node node-1" title="Himalayas (32.24°N)">32°N</span>
        </div>

        {/* Orbit Ring 2 (Tilted Longitudinal) */}
        <div className="globe-ring ring-tilted-1">
          <span className="orbital-node node-2" title="Jaipur (26.91°N)">26°N</span>
        </div>

        {/* Orbit Ring 3 (Cross Polar) */}
        <div className="globe-ring ring-tilted-2">
          <span className="orbital-node node-3" title="Varanasi (25.31°N)">25°N</span>
        </div>

        {/* Concentric Waypoint Radar Ping */}
        <div className="globe-radar-pulse" />
      </div>
    </div>
  );
}
