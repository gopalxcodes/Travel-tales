# TravelTales 🗺️✨
> **Local Tourism & Intelligent Trip Planning Platform**  
> *Developed for Hackathon Problem Statement A9*

[![Build Status](https://img.shields.io/badge/Build-Passing-emerald?style=flat-square)](https://vitejs.dev)
[![Tests](https://img.shields.io/badge/Vitest-26%20Passed-7C3AED?style=flat-square)](https://vitest.dev)
[![Lint](https://img.shields.io/badge/ESLint-0%20Errors-38BDF8?style=flat-square)](https://eslint.org)
[![Aesthetics](https://img.shields.io/badge/Design-Luxury%20Editorial-FF6B4A?style=flat-square)](https://fonts.google.com/specimen/Fraunces)

---

## 🌟 What is TravelTales?

**TravelTales** is a local tourism discovery and interactive itinerary planning web application designed to solve **Hackathon Problem A9**. It bridges the gap between regional destination storytelling and practical travel logistics.

Combining warm, high-contrast editorial aesthetics (Fraunces & Inter typography, deep emerald, electric purple, and coral accents) with client-first engineering, TravelTales allows travelers to:
1. Discover curated Indian destinations with transparent price estimates and regional attractions.
2. Build day-by-day interactive itineraries with dynamic budget forecasting.
3. Automatically catch schedule conflicts and travel-time gaps via a real-time Haversine distance engine.
4. Calculate fair group expense splits down to the exact paisa with a minimal-transactions settlement algorithm.
5. Get transparent, explainable family-friendly activity suggestions with zero black-box AI hype.
6. Export offline-ready itineraries in Markdown, Text, HTML, or print-optimized PDF.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18 or higher recommended)
- npm (v9 or higher)

### Setup & Run
```bash
# 1. Install dependencies
npm install

# 2. Start the local development server (default: http://localhost:5173)
npm run dev

# 3. Run the unit test suite (Vitest)
npm test

# 4. Check code linting (ESLint)
npm run lint

# 5. Create production build
npm run build

# 6. Preview production build locally
npm run preview
```

---

## 📁 Project Structure

```text
TravelTales/
├── index.html                 # HTML shell, Google Fonts (Fraunces, Inter), Leaflet CSS
├── package.json               # Dependencies (leaflet, react-router-dom, vitest)
├── vercel.json                # Single-page app client-side routing rewrites
├── .env.example               # Safe environment variable documentation template
├── dist/                      # Production build output
├── docs/                      # Comprehensive technical documentation
│   ├── REQUIREMENTS_CHECKLIST.md  # Status of all 9 core + 3 advanced features
│   ├── SAMPLE_DATA.md         # Schema & catalog of sample destinations
│   ├── INNOVATION.md          # Technical innovation & engineering statement
│   ├── LIMITATIONS.md         # Transparent boundaries & prototype disclosures
│   ├── DEMO_SCRIPT.md         # 2-minute timed walkthrough for hackathon judges
│   ├── DEPLOYMENT.md          # Vercel deployment guide & security practices
│   └── PAYMENTS.md            # Genuine Razorpay integration architecture guide
└── src/
    ├── main.jsx               # React 19 root entry with BrowserRouter & TravelProvider
    ├── App.jsx                # Route definitions (/destinations, /planner, /map, etc.)
    ├── context/               # Global state (TravelContext, local storage persistence)
    ├── data/                  # Static datasets (destinations, checklists, family rules)
    ├── components/            # Reusable UI components & CSS modules
    │   ├── Navbar.jsx         # Accessible sticky nav + mobile drawer
    │   ├── Hero.jsx           # Cinematic hero with editorial typography & search
    │   ├── DestinationCard.jsx# Interactive cards with category badges & heart pop
    │   ├── DestinationModal.jsx# Full destination detail with gallery & reviews
    │   ├── BudgetSummary.jsx  # Live dynamic budget calculator with room assumptions
    │   ├── ItineraryTimeline.jsx # Day-wise timeline with category-colored pins
    │   ├── ConflictPanel.jsx  # Overlap & transit-time conflict notifications
    │   ├── ExpenseSplitter.jsx# Group expenses, multiple payers & settlement matrix
    │   ├── FamilyPlanner.jsx  # Transparent rule-based group recommendations
    │   ├── MapView.jsx        # Leaflet OpenStreetMap with custom category SVG pins
    │   ├── PackingChecklist.jsx# Interactive categorized packing checklist
    │   ├── TripNotes.jsx      # Autosaving markdown-ready personal trip notes
    │   ├── ReviewSection.jsx  # Accessible star ratings & local review persistence
    │   ├── ExportModal.jsx    # Downloadable Markdown/Text/HTML & PDF print layout
    │   └── Footer.jsx         # Brand links, disclaimers, photo credits
    ├── pages/                 # Full view layouts
    │   ├── HomePage.jsx       # Landing page showcase
    │   ├── DestinationsPage.jsx# Live search, category chips, duration & budget filters
    │   ├── PlannerPage.jsx    # Central multi-tabbed trip planner
    │   ├── MapPage.jsx        # Interactive Leaflet map explorer
    │   ├── SavedPage.jsx      # Saved trips, favorite destinations, booking requests
    │   └── BookingPage.jsx    # 4-step demo inquiry wizard with disclaimer
    ├── services/              # Clean architectural service stubs
    │   └── paymentService.js  # Inert payment gateway placeholder interface
    ├── styles/                # Design tokens & global stylesheet
    │   ├── variables.css      # Palette, gradients, radii, shadows, type scales
    │   └── global.css         # Typography, reset, accessibility rings, @media print
    ├── tests/                 # Unit test suite (Vitest)
    │   ├── budget.test.js
    │   ├── conflicts.test.js
    │   ├── dates.test.js
    │   ├── familyRecommend.test.js
    │   └── splitExpenses.test.js
    └── utils/                 # Pure calculation & formatting logic
        ├── budget.js          # Room assumptions, food, transit, entry fees summation
        ├── conflicts.js       # Temporal overlaps & Haversine distance calculations
        ├── dates.js           # Timezone-safe date validation (max 30 days)
        ├── export.js          # Markdown, Text, HTML Blob generators & print trigger
        ├── familyRecommend.js # Deterministic rule engine & safety exclusions
        ├── format.js          # Intl currency (INR), duration, and time formatters
        ├── splitExpenses.js   # Integer-paise math & minimal debt settlement
        └── storage.js         # Namespaced, error-safe localStorage wrapper
```

---

## 🏆 Feature Implementation (A9 Hackathon Scope)

### Mandatory Core Features (1 to 9)
- **1. Premium Landing Page:** Sticky navigation, mobile drawer, cinematic hero, editorial typography, search bar, category tiles, and responsive footer.
- **2. Destination Discovery:** 10 curated regional destinations (Mathura, Vrindavan, Jaipur, Agra, Rishikesh, Varanasi, Udaipur, Haridwar, Jaisalmer, Manali) with live search, multi-select category chips, duration and budget filters, and persistent favorites.
- **3. Interactive Trip Planner:** Custom date selector (max 30 days), 1–20 travelers, day-wise timeline, rule-based itinerary suggestions, and dynamic live budget calculator with room assumptions.
- **4. Interactive Leaflet Map:** OpenStreetMap integration with custom SVG pins styled in category signature colors (solving Vite marker asset bugs), popups, side panel synchronization, and responsive drawer.
- **5. Saved Trips & Local Storage:** Robust versioned storage (`traveltales:v1:...`) with try/catch fallback; survives browser refresh; supports duplicate, edit, export, and delete.
- **6. Itinerary Export:** Clean Markdown, plain text, and standalone HTML blob downloads, plus an optimized print stylesheet (`@media print`) that strips navigation and controls for pristine PDFs.
- **7. Reviews & Personal Notes:** Keyboard-accessible star ratings; user reviews stored locally and clearly distinguished from demo samples; autosaving notes with visual save indicator.
- **8. Demo Booking Workflow:** 4-step inquiry wizard with contact validation, persistent disclaimer banners, `DEMO-XXXXXX` reference codes, and an educational "Why this is a demo" modal.
- **9. Payment Gateway Structure:** Clean, inert service stub (`src/services/paymentService.js`) returning `{ status: 'not_configured' }`; disabled UI button; zero fake cards; full Razorpay architecture guide in [`docs/PAYMENTS.md`](file:///c:/Users/desde/Desktop/TravelTales/docs/PAYMENTS.md).

### Advanced Innovations (10 to 12)
- **10. Budget-Sharing Calculator (ExpenseSplitter):** Handles unequal contributions, multiple payers, 5 split modes (equal, selected, custom amounts, percentages, shares), integer-paise math, and a minimal-transactions settlement algorithm.
- **11. Itinerary Conflict Checker (ConflictPanel):** Real-time detection of overlapping slots, long days (>10 hrs), missing durations, and spatial travel-time conflicts calculated using the Haversine formula.
- **12. Family-Friendly Planner (FamilyPlanner):** Deterministic rule-based scoring engine for groups with toddlers, children, seniors, or accessibility requirements, complete with transparent "Why this was suggested" explanations.

---

## 🛠️ Technology Stack

- **Core:** JavaScript (ESNext), React 19, Vite 6
- **Routing:** React Router v7 (`react-router-dom`)
- **Mapping:** Leaflet & React-Leaflet with OpenStreetMap tiles
- **Styling:** Vanilla CSS with custom design tokens (`variables.css`), CSS Glassmorphism, and responsive CSS Grid / Flexbox
- **Testing:** Vitest (26 unit tests passing across pure calculation utilities)
- **Linting:** ESLint with React Hooks and React Refresh configurations
- **Data Persistence:** Client-side HTML5 LocalStorage with versioned keys

---

## 📸 Screenshots & Visual Tour

*(To add screenshots to your repository, capture PNGs from localhost:5173 or your live Vercel deployment, place them in `docs/screenshots/`, and link them below)*

- **Hero & Landing Page:** `docs/screenshots/landing_page.png`
- **Destination Discovery & Filters:** `docs/screenshots/destinations.png`
- **Interactive Trip Planner & Live Budget:** `docs/screenshots/planner.png`
- **Expense Splitter & Settlement:** `docs/screenshots/expense_splitter.png`
- **Leaflet OpenStreetMap View:** `docs/screenshots/map_view.png`

---

## ⚠️ Honest Limitations & Design Disclosures

As detailed in [`docs/LIMITATIONS.md`](file:///c:/Users/desde/Desktop/TravelTales/docs/LIMITATIONS.md):
- **Pricing:** All accommodation, food, and ticket prices are illustrative estimates for demo purposes.
- **Bookings:** No live inventory is connected; submissions generate demo reference numbers without making real reservations.
- **Payments:** No live payment processing is active; credit card or UPI forms are deliberately not faked.
- **Intelligence:** Group recommendations are rule-based heuristics, not external generative AI models.
- **Transit Times:** Conflict checks estimate straight-line distances and do not reflect real-time live traffic feeds.

---

## 🌐 Live Deployment

- **Production URL:** *[Deploy to Vercel following the guide in docs/DEPLOYMENT.md]*
- **Vercel Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

---

## 📚 Technical Documentation Index

- [Requirements Checklist (All 12 Features)](file:///c:/Users/desde/Desktop/TravelTales/docs/REQUIREMENTS_CHECKLIST.md)
- [Sample Data Schema & Catalog](file:///c:/Users/desde/Desktop/TravelTales/docs/SAMPLE_DATA.md)
- [Engineering Innovation Statement](file:///c:/Users/desde/Desktop/TravelTales/docs/INNOVATION.md)
- [Honest Limitations & Disclosures](file:///c:/Users/desde/Desktop/TravelTales/docs/LIMITATIONS.md)
- [2-Minute Judge Demo Script](file:///c:/Users/desde/Desktop/TravelTales/docs/DEMO_SCRIPT.md)
- [Vercel Deployment Guide](file:///c:/Users/desde/Desktop/TravelTales/docs/DEPLOYMENT.md)
- [Razorpay Genuine Architecture Guide](file:///c:/Users/desde/Desktop/TravelTales/docs/PAYMENTS.md)
