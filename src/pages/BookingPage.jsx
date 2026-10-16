/**
 * Booking Enquiry Workflow (Feature 8 & 9)
 * Multi-step booking request with validation, persistent demo disclaimers,
 * "Why this is a demo" architecture panel, disabled "Pay online" button, and reference generation.
 */

import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTravel } from '../context/travelContextBase.js';
import { DESTINATIONS } from '../data/destinations.js';
import { paymentService } from '../services/paymentService.js';
import './BookingPage.css';

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addDemoBooking } = useTravel();

  const initialDestId = searchParams.get('destId') || 'mathura';
  const defaultDest = DESTINATIONS.find((d) => d.id === initialDestId) || DESTINATIONS[0];

  // Steps: 1: Trip & Dates, 2: Preferences, 3: Contact, 4: Review, 5: Recorded
  const [currentStep, setCurrentStep] = useState(1);

  // Form Fields
  const [selectedDestId, setSelectedDestId] = useState(defaultDest.id);
  const [checkInDate, setCheckInDate] = useState('2026-10-20');
  const [checkOutDate, setCheckOutDate] = useState('2026-10-23');
  const [datesStr, setDatesStr] = useState('20 Oct 2026 - 23 Oct 2026');
  const [travellerCount, setTravellerCount] = useState(2);
  const [roomCount, setRoomCount] = useState(1);

  const [stayPreference, setStayPreference] = useState('Heritage Haveli / Boutique');
  const [transitPreference, setTransitPreference] = useState('Private Chauffeur / AC Cab');
  const [specialRequests, setSpecialRequests] = useState('');

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [validationError, setValidationError] = useState('');

  const [recordedReference, setRecordedReference] = useState(null);

  const matchedDest = DESTINATIONS.find((d) => d.id === selectedDestId) || DESTINATIONS[0];

  // Calculated Pricing matching Reference
  const roomPrice = (matchedDest.estimatedDailyBudgetINR?.accommodation || 3000) * 3 * roomCount;
  const taxesAndFees = Math.round(roomPrice * 0.12);
  const totalAmount = roomPrice + taxesAndFees;

  const handleNextFromStep1 = (e) => {
    e.preventDefault();
    setCurrentStep(3); // Smoothly proceed to contact details & review
  };

  const handleNextFromStep2 = (e) => {
    e.preventDefault();
    setCurrentStep(3);
  };

  const handleNextFromStep3 = (e) => {
    e.preventDefault();
    setValidationError('');

    if (!contactName.trim()) {
      setValidationError('Please enter your full name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail.trim())) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    const phoneRegex = /^[0-9+\s-]{10,14}$/;
    if (!phoneRegex.test(contactPhone.trim())) {
      setValidationError('Please enter a valid 10-digit phone number.');
      return;
    }

    setCurrentStep(4);
  };

  const handleRecordDemoRequest = () => {
    const bookingPayload = {
      destinationId: matchedDest.id,
      destinationName: matchedDest.name,
      dates: datesStr,
      travellers: travellerCount,
      stayType: stayPreference,
      transportMode: transitPreference,
      specialRequests: specialRequests.trim(),
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      contactPhone: contactPhone.trim()
    };

    const recorded = addDemoBooking(bookingPayload);
    setRecordedReference(recorded);
    setCurrentStep(5);
  };

  return (
    <div className="booking-page container">
      {/* Persistent Demo Warning Banner */}
      <div className="booking-persistent-banner" role="alert">
        <span className="banner-alert-icon">⚠️</span>
        <div className="banner-alert-text">
          <strong>Demo Enquiry Mode Only:</strong> TravelTales has no live hotel or airline inventory. No actual reservations are created and no payment is taken.
        </div>
      </div>

      <div className="booking-content-grid">
        {/* Main Multi-Step Form */}
        <div className="booking-form-card">
          {/* Progress Indicator */}
          {currentStep < 5 && (
            <div className="booking-steps-nav">
              <div className={`step-dot ${currentStep >= 1 ? 'active' : ''}`}>1. Details</div>
              <div className={`step-dot ${currentStep >= 2 ? 'active' : ''}`}>2. Preferences</div>
              <div className={`step-dot ${currentStep >= 3 ? 'active' : ''}`}>3. Contact</div>
              <div className={`step-dot ${currentStep >= 4 ? 'active' : ''}`}>4. Review</div>
            </div>
          )}

          {/* Step 1: Book Your Stay Card matching Reference Panel 6 */}
          {currentStep === 1 && (
            <form onSubmit={handleNextFromStep1} className="step-pane-book-stay">
              <div className="book-stay-header">
                <h3 className="book-stay-title">Book Your Stay</h3>
                <button
                  type="button"
                  className="book-stay-close-btn"
                  onClick={() => navigate(-1)}
                  aria-label="Close booking card"
                >
                  ✕
                </button>
              </div>

              {/* Destination Resort Thumbnail Card */}
              <div className="book-resort-card">
                <img
                  src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=80&auto=format&fit=crop"
                  alt="The Himalayan Retreat"
                  className="resort-thumb-img"
                />
                <div className="resort-thumb-info">
                  <h4 className="resort-title">The Himalayan Retreat</h4>
                  <span className="resort-location">{matchedDest.name}, {matchedDest.state}</span>
                  <span className="resort-rating">★ 4.7</span>
                </div>
              </div>

              {/* Check-in and Check-out Date Pickers */}
              <div className="book-dates-2col">
                <div className="date-field-col">
                  <label htmlFor="bookCheckIn" className="book-field-label">Check-in</label>
                  <input
                    id="bookCheckIn"
                    type="date"
                    className="book-input-control"
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    required
                  />
                </div>
                <div className="date-field-col">
                  <label htmlFor="bookCheckOut" className="book-field-label">Check-out</label>
                  <input
                    id="bookCheckOut"
                    type="date"
                    className="book-input-control"
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Rooms & Guests Steppers */}
              <div className="book-steppers-2col">
                <div className="stepper-col">
                  <label className="book-field-label">Rooms</label>
                  <div className="book-stepper-box">
                    <button
                      type="button"
                      className="book-step-btn"
                      onClick={() => setRoomCount(Math.max(1, roomCount - 1))}
                    >
                      ‹
                    </button>
                    <span className="book-step-val">{roomCount}</span>
                    <button
                      type="button"
                      className="book-step-btn"
                      onClick={() => setRoomCount(roomCount + 1)}
                    >
                      ›
                    </button>
                  </div>
                </div>

                <div className="stepper-col">
                  <label className="book-field-label">Guests</label>
                  <div className="book-stepper-box">
                    <button
                      type="button"
                      className="book-step-btn"
                      onClick={() => setTravellerCount(Math.max(1, travellerCount - 1))}
                    >
                      ‹
                    </button>
                    <span className="book-step-val">{travellerCount}</span>
                    <button
                      type="button"
                      className="book-step-btn"
                      onClick={() => setTravellerCount(travellerCount + 1)}
                    >
                      ›
                    </button>
                  </div>
                </div>
              </div>

              {/* Price Calculation Breakdown matching Reference */}
              <div className="book-price-breakdown">
                <div className="price-line-row">
                  <span className="price-item-name">Room Price</span>
                  <span className="price-item-amt">₹{roomPrice.toLocaleString('en-IN')}</span>
                </div>
                <div className="price-line-row">
                  <span className="price-item-name">Taxes & Fees</span>
                  <span className="price-item-amt">₹{taxesAndFees.toLocaleString('en-IN')}</span>
                </div>
                <div className="price-divider-line" />
                <div className="price-line-row total-row">
                  <span className="total-name">Total Amount</span>
                  <span className="total-amt">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Full-Width Bright Lime CTA Button */}
              <button type="submit" className="book-lime-submit-btn">
                Continue to Payment
              </button>

              {/* Demo Booking Notice Callout */}
              <div className="book-demo-disclaimer-pill">
                <span className="demo-check-icon">✓</span>
                <span>This is a demo booking request. No real payment will be charged.</span>
              </div>
            </form>
          )}

          {/* Step 2: Preferences */}
          {currentStep === 2 && (
            <form onSubmit={handleNextFromStep2} className="step-pane">
              <h3 className="step-title">Step 2: Stay & Transit Preferences</h3>
              <p className="step-desc">Customize your accommodation style and local transport requirements.</p>

              <div className="form-group">
                <label className="form-label" htmlFor="stayPrefSelect">Accommodation Preference:</label>
                <select
                  id="stayPrefSelect"
                  className="form-control"
                  value={stayPreference}
                  onChange={(e) => setStayPreference(e.target.value)}
                >
                  <option value="Heritage Haveli / Boutique">Heritage Haveli / Boutique Hotel</option>
                  <option value="Standard 3-Star Family Hotel">Standard 3-Star Family Hotel</option>
                  <option value="Riverside Ashram / Spiritual Guesthouse">Riverside Ashram / Spiritual Guesthouse</option>
                  <option value="Backpacker Hostel / Budget Dorm">Backpacker Hostel / Budget Dorm</option>
                  <option value="5-Star Luxury Resort">5-Star Luxury Resort</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="transitPrefSelect">Local Transit Mode:</label>
                <select
                  id="transitPrefSelect"
                  className="form-control"
                  value={transitPreference}
                  onChange={(e) => setTransitPreference(e.target.value)}
                >
                  <option value="Private Chauffeur / AC Cab">Private Chauffeur / AC Cab</option>
                  <option value="Self-drive Rental">Self-drive Rental</option>
                  <option value="Local Auto-Rickshaws & E-Rickshaws">Local Auto-Rickshaws & E-Rickshaws</option>
                  <option value="Public Trains & Buses">Public Trains & Buses</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="specialReqsInput">Special Requests or Accessibility Needs:</label>
                <textarea
                  id="specialReqsInput"
                  className="form-control"
                  rows="3"
                  placeholder="e.g. Ground floor room needed for elderly grandmother, vegetarian breakfast only..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                />
              </div>

              <div className="step-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep(1)}>
                  ← Back
                </button>
                <button type="submit" className="btn btn-primary">
                  Continue to Contact Details →
                </button>
              </div>
            </form>
          )}

          {/* Step 3: Contact Details */}
          {currentStep === 3 && (
            <form onSubmit={handleNextFromStep3} className="step-pane">
              <h3 className="step-title">Step 3: Contact Details</h3>
              <p className="step-desc">Enter your contact details so our demo enquiry is properly logged.</p>

              {validationError && (
                <div className="form-error-alert" role="alert">{validationError}</div>
              )}

              <div className="form-group">
                <label className="form-label" htmlFor="contactNameInput">Full Name *</label>
                <input
                  id="contactNameInput"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Meera Raman"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contactEmailInput">Email Address *</label>
                <input
                  id="contactEmailInput"
                  type="email"
                  className="form-control"
                  placeholder="e.g. meera@example.com"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contactPhoneInput">Phone Number (10 Digits) *</label>
                <input
                  id="contactPhoneInput"
                  type="tel"
                  className="form-control"
                  placeholder="e.g. 9876543210"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  required
                />
              </div>

              <div className="step-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep(2)}>
                  ← Back
                </button>
                <button type="submit" className="btn btn-primary">
                  Review Enquiry Summary →
                </button>
              </div>
            </form>
          )}

          {/* Step 4: Review Summary */}
          {currentStep === 4 && (
            <div className="step-pane">
              <h3 className="step-title">Step 4: Review Enquiry Summary</h3>
              <p className="step-desc">Please verify your demo travel enquiry before recording.</p>

              <div className="booking-summary-box">
                <div className="summary-row">
                  <span>Destination:</span>
                  <strong>{matchedDest.name}, {matchedDest.state}</strong>
                </div>
                <div className="summary-row">
                  <span>Dates:</span>
                  <strong>{datesStr}</strong>
                </div>
                <div className="summary-row">
                  <span>Travellers:</span>
                  <strong>{travellerCount} persons</strong>
                </div>
                <div className="summary-row">
                  <span>Stay Preference:</span>
                  <strong>{stayPreference}</strong>
                </div>
                <div className="summary-row">
                  <span>Transit Mode:</span>
                  <strong>{transitPreference}</strong>
                </div>
                <div className="summary-row">
                  <span>Primary Contact:</span>
                  <strong>{contactName} ({contactEmail}, {contactPhone})</strong>
                </div>
                {specialRequests && (
                  <div className="summary-row">
                    <span>Notes:</span>
                    <span>{specialRequests}</span>
                  </div>
                )}
              </div>

              {/* Payment Section - Explicitly Stubbed & Disabled */}
              <div className="payment-integration-box">
                <div className="payment-box-header">
                  <span className="payment-title">💳 Online Payment Option</span>
                  <span className="badge badge-warning">
                    {paymentService.isConfigured() ? 'Gateway Active' : 'Prototype Stub (Not Configured)'}
                  </span>
                </div>
                <p className="payment-note">
                  Real payment gateways (e.g. Razorpay) require server-side signature verification with secret keys that must never be exposed in client-side code.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm disabled-pay-btn"
                  disabled
                  title="Payment gateway is intentionally not configured in this prototype"
                >
                  Pay Online (Coming Soon - Backend Required)
                </button>
              </div>

              <div className="step-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setCurrentStep(3)}>
                  ← Edit Details
                </button>
                <button
                  type="button"
                  className="btn btn-emerald"
                  onClick={handleRecordDemoRequest}
                >
                  Record Demo Request ✓
                </button>
              </div>
            </div>
          )}

          {/* Step 5: Final Recorded Screen */}
          {currentStep === 5 && recordedReference && (
            <div className="step-pane text-center">
              <div className="recorded-success-bubble">✓</div>
              <h2 className="recorded-title">Request Recorded (Demo)</h2>
              <span className="recorded-ref-code">Reference ID: {recordedReference.id}</span>

              <p className="recorded-desc">
                Your demo enquiry for <strong>{recordedReference.destinationName}</strong> has been logged to your local device storage.
              </p>

              <div className="recorded-notice-callout">
                <p>
                  <strong>No Payment Was Taken:</strong> This is a student hackathon demonstration prototype. No actual hotel or flight booking has taken place.
                </p>
              </div>

              <div className="recorded-btn-row">
                <button
                  type="button"
                  className="btn btn-emerald"
                  onClick={() => navigate('/saved')}
                >
                  View in Saved Requests
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/planner')}
                >
                  Return to Trip Planner
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: "Why this is a Demo" Explanation Panel */}
        <aside className="why-demo-panel">
          <h4 className="why-demo-heading">Why this is a Demo</h4>
          <p className="why-demo-p">
            In genuine production travel platforms, live bookings and room reservations require real-time partner infrastructure:
          </p>

          <ul className="why-demo-points">
            <li>
              <strong>Channel Manager APIs:</strong> Live room rates and vacant inventory necessitate commercial contracts with platforms like Amadeus, Sabre, or Hotelbeds.
            </li>
            <li>
              <strong>Secret Credentials:</strong> API tokens and Private Keys must reside strictly on protected backend servers to prevent fraud.
            </li>
            <li>
              <strong>Cryptographic Verification:</strong> Payment webhooks and order generation must be cryptographically signed (HMAC SHA256).
            </li>
            <li>
              <strong>Zero False Promises:</strong> TravelTales never simulates fake room confirmation numbers or fabricated credit card processing.
            </li>
          </ul>

          <div className="why-demo-footer">
            <span>Read full payment architecture in <code>docs/PAYMENTS.md</code>.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
