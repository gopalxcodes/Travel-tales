/**
 * TravelTales Minimalist Dark Sticky Navigation
 * Accessible mobile drawer, keyboard Escape listener, sleek tech logo mark
 */

import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useTravel } from '../context/travelContextBase.js';
import './Navbar.css';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { favorites, savedTrips, user, isAuthenticated, openAuthModal, logout } = useTravel();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isMobileMenuOpen) setIsMobileMenuOpen(false);
        if (isUserMenuOpen) setIsUserMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen, isUserMenuOpen]);

  const totalSavedCount = favorites.length + savedTrips.length;

  return (
    <header className="navbar-header">
      <div className="container navbar-container">
        {/* Brand Logo & Wordmark */}
        <NavLink to="/" className="navbar-brand" aria-label="TravelTales Home" onClick={closeMobileMenu}>
          <div className="logo-icon-wrapper">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <circle cx="16" cy="16" r="15" fill="#0D131F" stroke="#B7F36B" strokeWidth="2" />
              <text x="16" y="21" textAnchor="middle" fill="#B7F36B" fontFamily="var(--font-heading)" fontSize="16" fontWeight="bold">A</text>
            </svg>
          </div>
          <span className="brand-wordmark">
            Travel<span className="brand-accent">Tales</span>
          </span>
        </NavLink>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav" aria-label="Main Navigation">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Home
          </NavLink>
          <NavLink to="/destinations" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Destinations
          </NavLink>
          <NavLink to="/planner" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Trip Planner
          </NavLink>
          <NavLink to="/map" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Map Explorer
          </NavLink>
          <NavLink to="/saved" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Saved
            {totalSavedCount > 0 && (
              <span className="nav-badge" aria-label={`${totalSavedCount} items saved`}>
                {totalSavedCount}
              </span>
            )}
          </NavLink>
        </nav>

        {/* Action Button & User Profile Controls */}
        <div className="navbar-actions">
          {/* Circular Quick Search Icon */}
          <NavLink to="/destinations" className="nav-icon-circle" title="Search destinations" aria-label="Search destinations">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </NavLink>

          {/* Primary Lime CTA */}
          <NavLink to="/planner" className="btn btn-primary btn-sm btn-nav-cta">
            Plan My Trip
          </NavLink>

          {/* Authentication Actions */}
          {isAuthenticated ? (
            <div className="nav-user-container">
              <button
                type="button"
                className="nav-user-avatar"
                title={user.user_metadata?.full_name || user.email}
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                aria-label="Traveler profile"
              >
                <span className="user-avatar-initials">
                  {(user.user_metadata?.full_name || user.email || 'T').charAt(0).toUpperCase()}
                </span>
              </button>

              {isUserMenuOpen && (
                <div className="nav-user-dropdown">
                  <div className="nav-user-info">
                    <span className="nav-user-name">{user.user_metadata?.full_name || 'Traveler'}</span>
                    <span className="nav-user-email">{user.email}</span>
                  </div>
                  <button
                    type="button"
                    className="nav-user-logout-btn"
                    onClick={() => {
                      logout();
                      setIsUserMenuOpen(false);
                    }}
                  >
                    Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-sm btn-nav-auth"
              onClick={openAuthModal}
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            className="hamburger-btn"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            <span className={`hamburger-bar ${isMobileMenuOpen ? 'open' : ''}`}></span>
            <span className={`hamburger-bar ${isMobileMenuOpen ? 'open' : ''}`}></span>
            <span className={`hamburger-bar ${isMobileMenuOpen ? 'open' : ''}`}></span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div className={`mobile-drawer ${isMobileMenuOpen ? 'open' : ''}`} aria-hidden={!isMobileMenuOpen}>
        <div className="mobile-drawer-content">
          <nav className="mobile-nav" aria-label="Mobile Navigation">
            <NavLink to="/" className="mobile-nav-link" onClick={closeMobileMenu} end>
              Home
            </NavLink>
            <NavLink to="/destinations" className="mobile-nav-link" onClick={closeMobileMenu}>
              Explore Destinations
            </NavLink>
            <NavLink to="/planner" className="mobile-nav-link" onClick={closeMobileMenu}>
              Trip Planner
            </NavLink>
            <NavLink to="/map" className="mobile-nav-link" onClick={closeMobileMenu}>
              Map Explorer
            </NavLink>
            <NavLink to="/saved" className="mobile-nav-link" onClick={closeMobileMenu}>
              Saved Trips & Favorites
              {totalSavedCount > 0 && <span className="nav-badge">{totalSavedCount}</span>}
            </NavLink>
            <NavLink to="/booking" className="mobile-nav-link" onClick={closeMobileMenu}>
              Demo Booking Request
            </NavLink>

            {isAuthenticated ? (
              <button
                type="button"
                className="mobile-nav-link"
                style={{ background: 'none', border: 'none', textAlign: 'left', width: '100%', cursor: 'pointer', color: '#fca5a5' }}
                onClick={() => {
                  logout();
                  closeMobileMenu();
                }}
              >
                Log Out ({user.email})
              </button>
            ) : (
              <button
                type="button"
                className="mobile-nav-link"
                style={{ background: 'none', border: 'none', textAlign: 'left', width: '100%', cursor: 'pointer', color: '#b7f36b' }}
                onClick={() => {
                  closeMobileMenu();
                  openAuthModal();
                }}
              >
                Sign In / Register
              </button>
            )}
          </nav>
          <div className="mobile-drawer-footer">
            <NavLink to="/planner" className="btn btn-primary btn-lg" onClick={closeMobileMenu} style={{ width: '100%' }}>
              Start Planning Now
            </NavLink>
          </div>
        </div>
      </div>
    </header>
  );
}
