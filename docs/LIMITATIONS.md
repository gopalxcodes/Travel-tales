# TravelTales — Honest Product Limitations & Design Boundaries

In keeping with hackathon integrity and professional software engineering standards, this document transparently lists all boundaries, deliberate architectural trade-offs, and prototype limitations in TravelTales.

---

## 1. Illustrative Pricing & Static Data
- **No Live Price Feeds:** All accommodation rates, transport estimates, and attraction entry fees are sample estimates stored in `src/data/destinations.js`. They are not synchronized with real-time hotel pricing engines (e.g. Amadeus, Booking.com) or dynamic flight aggregators.
- **Inflation & Seasonality:** Real-world hotel and cab prices fluctuate heavily across festivals, peak seasons, and weekends. Our estimates represent typical off-peak / mid-season baselines.

---

## 2. Demo Reviews & Content Verification
- **Demo Badging:** Sample reviews bundled in the initial dataset are demonstrative and not sourced from verified travelers. They are clearly badged in the UI as *"Demo sample review, not from a real traveller"*.
- **User Reviews Persistence:** Reviews written by the user in the app are persisted locally on the current device (`localStorage`). They are not synced to a central multi-user moderation database.

---

## 3. Demo Booking Workflow (No Live Reservations)
- **Zero Inventory:** TravelTales possesses no live hotel inventory, GDS (Global Distribution System) feeds, or bus/train operator connections.
- **Inquiry Record Only:** The multi-step booking wizard generates a mock reference (`DEMO-XXXXXX`) and records preferences in `localStorage` under `traveltales:v1:bookings`. No actual room or transport seat is reserved.
- **Clear Disclaimer:** Every screen of the booking flow prominently displays: *"Demo only. TravelTales has no live hotel or transport inventory. No reservation is made and no payment is taken."*

---

## 4. Payment Gateway Placeholder
- **No Frontend Credentials:** Real payment processing requires a server-side backend with private secret keys (e.g. Razorpay Key Secret) and webhook listeners to prevent client-side payment tampering.
- **Inert Service:** `src/services/paymentService.js` is an inert mock interface that returns `{ status: 'not_configured' }`. The UI includes a disabled *"Pay online (coming soon)"* button with an educational modal, and absolutely no fake card or UPI forms. See [`docs/PAYMENTS.md`](file:///c:/Users/desde/Desktop/TravelTales/docs/PAYMENTS.md) for full architecture specifications.

---

## 5. Transparent Rule-Based Engine (No External AI Service)
- **Deterministic Rules:** Recommendations in the Family-Friendly planner utilize deterministic heuristics and scoring matrices (`src/data/familyRules.js`).
- **No Generative AI:** We do not call OpenAI or Gemini APIs to synthesize itinerary text on the fly. This guarantees instant, reliable, zero-cost, and offline-compatible execution without hallucination.

---

## 6. Spatial Straight-Line Travel Time Estimates
- **Haversine Distance:** Travel-time conflict alerts compute the great-circle (straight-line) distance between GPS coordinates and assume an average urban transit speed (25 km/h for local cities, 45 km/h for inter-city).
- **Traffic & Topography:** Real-world transit times vary due to mountain roads, one-way streets, traffic congestion, and train schedules. These checks are clearly labeled as *"rough estimate based on straight-line distance"*.

---

## 7. Storage & Client-Side Scope
- **Device-Bound Data:** All trip plans, favorites, and expenses are saved in the browser's `localStorage` under the `traveltales:v1:...` namespace. Clearing browser cache or switching devices will not carry over existing drafts.
- **Storage Limits:** Standard browser `localStorage` is capped at approximately 5MB, which is more than sufficient for hundreds of text itineraries but cannot store high-resolution image uploads.

---

## 8. OpenStreetMap Tile Fair-Use Policy
- **Public OSM Servers:** Leaflet maps consume default tile sets from `tile.openstreetmap.org` under the OpenStreetMap Tile Usage Policy.
- **Production Requirement:** High-traffic commercial deployments require a dedicated tile provider (e.g., Mapbox, Stadia Maps, or self-hosted tile servers) to respect community tile infrastructure.
