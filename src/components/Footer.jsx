/**
 * TravelTales Footer
 * Minimalist dark aesthetics, honest prototype disclaimers, photo credits, and quick links
 */

import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="traveltales-footer">
      <div className="container footer-container">
        <div className="footer-top">
          {/* Brand Info */}
          <div className="footer-brand-col">
            <div className="footer-brand">
              <span className="brand-wordmark">
                Travel<span className="brand-accent">Tales</span>
              </span>
            </div>
            <p className="footer-tagline">
              Intelligent trip planning and regional discovery across India. Experience Himalayan peaks, desert dunes, coastal backwaters, historic palaces, and vibrant cultural trails.
            </p>
            <div className="footer-hackathon-pill">
              Hackathon Solution A9 • Local Tourism & Trip Intelligence
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="footer-links-col">
            <h4 className="footer-heading">Platform</h4>
            <ul className="footer-links-list">
              <li><Link to="/destinations">Explore Destinations</Link></li>
              <li><Link to="/planner">Interactive Trip Planner</Link></li>
              <li><Link to="/map">Map Explorer</Link></li>
              <li><Link to="/saved">Saved Itineraries & Favourites</Link></li>
              <li><Link to="/booking">Demo Booking Request</Link></li>
            </ul>
          </div>

          {/* Core Highlights */}
          <div className="footer-links-col">
            <h4 className="footer-heading">Intelligence Engine</h4>
            <ul className="footer-links-list">
              <li><span>Real-time Dynamic Budgeting</span></li>
              <li><span>Temporal Conflict Checker</span></li>
              <li><span>Paisa-Exact Expense Splitter</span></li>
              <li><span>Explainable Family Recommender</span></li>
              <li><span>Offline Markdown & PDF Export</span></li>
            </ul>
          </div>

          {/* Prototype Disclosure */}
          <div className="footer-notice-col">
            <h4 className="footer-heading">Prototype Integrity</h4>
            <p className="footer-disclaimer-text">
              <strong>Illustrative Estimates:</strong> All costs, times, and ticket estimates are approximations for demonstration, not commercial quotes.
            </p>
            <p className="footer-disclaimer-text">
              <strong>Photo Credits:</strong> Cinematic travel photography sourced from Unsplash creators under open community licensing.
            </p>
            <p className="footer-disclaimer-text">
              <strong>Local Privacy:</strong> All trips and expenses are persisted locally in browser localStorage.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} TravelTales. Built for Hackathon Problem A9.</p>
          <p className="footer-bottom-tech">React 19 • Vite • OpenStreetMap Leaflet • Pure CSS Tokens</p>
        </div>
      </div>
    </footer>
  );
}
