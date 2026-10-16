# TravelTales — Sample Data Documentation

> **Important Notice**: All pricing, duration, attraction details, family scores, and sample reviews in TravelTales are illustrative estimates created solely for testing and demonstration during Hackathon Problem A9. They do not represent live market prices or real-time partner inventory.

---

## 1. Overview of Data Files

| Dataset | File Location | Purpose & Consumer |
|---|---|---|
| **Destinations & Attractions** | [`src/data/destinations.js`](file:///c:/Users/desde/Desktop/TravelTales/src/data/destinations.js) | Core destination catalog, coordinates for Leaflet map, attractions for itinerary builder, and illustrative daily budget tiers. |
| **Checklist Defaults** | [`src/data/checklistDefaults.js`](file:///c:/Users/desde/Desktop/TravelTales/src/data/checklistDefaults.js) | Default categorized packing checklist items used when initializing a new trip. |
| **Family Recommender Rules** | [`src/data/familyRules.js`](file:///c:/Users/desde/Desktop/TravelTales/src/data/familyRules.js) | Transparent weighting coefficients, exclusion rules, and interest mapping for group travel suggestions. |

---

## 2. Destination Schema & Field Specifications

Every destination object inside `src/data/destinations.js` implements the following schema:

```javascript
{
  id: "mathura",                     // Unique kebab-case identifier (string)
  name: "Mathura",                   // Display name of the city/locality (string)
  state: "Uttar Pradesh",            // State name for regional filtering (string)
  tagline: "Birthplace of Lord Krishna", // Editorial subline (string)
  description: "...",                // Comprehensive overview paragraph (string)
  categories: ["Spiritual", "Cultural"], // Array from: 'Spiritual', 'Adventure', 'Cultural', 'Nature', 'Weekend Getaways'
  image: "https://images.unsplash...", // Unsplash photo URL with ?w=800&q=80 params
  latitude: 27.4924,                 // GPS Latitude (float) for Leaflet markers and Haversine distance
  longitude: 77.6737,                // GPS Longitude (float)
  recommendedDurationDays: 2,        // Suggested visit duration (integer)
  budgetTier: "Budget",              // "Budget" | "Mid-range" | "Premium"
  estimatedDailyBudget: {            // Illustrative daily per-person expenses (INR)
    accommodation: 1200,             // Assumes standard double occupancy
    food: 600,                       // 3 meals + snacks
    localTransport: 400,             // Auto/e-rickshaw
    entryTickets: 150                // Basic museum/temple entries
  },
  bestTimeToVisit: "October to March",
  localFood: ["Mathura Peda", ...],  // Array of local specialties
  travelTips: ["...", ...],          // Array of helpful visitor tips
  howToReach: "...",                 // Brief transit connectivity note
  childFriendlyScore: 4.2,           // 1.0 to 5.0 score for family recommendations
  seniorFriendlyScore: 3.8,          // 1.0 to 5.0 score for elderly travellers
  walkingIntensity: "moderate",      // "relaxed" | "moderate" | "active"
  accessibilityNotes: "...",         // Wheelchair & step-free information
  attractions: [ ... ],              // List of attractions (see below)
  sampleReviews: [ ... ]             // Illustrative demo reviews
}
```

### Attraction Schema

```javascript
{
  id: "krishna-janmabhoomi",
  name: "Shri Krishna Janmabhoomi Temple Complex",
  category: "Spiritual",
  durationMinutes: 90,               // Standard visit duration for timetable planning
  estimatedCost: 50,                 // Illustrative entry fee per adult (INR)
  latitude: 27.505,                  // Precise attraction GPS coordinates
  longitude: 77.670,
  intensity: "low",                  // Physical exertion: "low" | "moderate" | "high"
  childFriendly: true,               // Safe/engaging for young children
  suitableAges: "All ages",
  description: "..."
}
```

---

## 3. Curated Sample Destinations (A9 Requirements)

The catalog includes 10 destinations covering all 5 categories:

1. **Mathura** (Spiritual / Cultural) — Uttar Pradesh
2. **Vrindavan** (Spiritual / Cultural) — Uttar Pradesh
3. **Jaipur** (Cultural / Weekend Getaways) — Rajasthan
4. **Agra** (Cultural / Weekend Getaways) — Uttar Pradesh
5. **Rishikesh** (Adventure / Spiritual / Nature) — Uttarakhand
6. **Varanasi** (Spiritual / Cultural) — Uttar Pradesh
7. **Udaipur** (Cultural / Weekend Getaways) — Rajasthan
8. **Haridwar** (Spiritual / Cultural) — Uttarakhand
9. **Jaisalmer** (Cultural / Adventure) — Rajasthan
10. **Manali** (Adventure / Nature) — Himachal Pradesh

---

## 4. How to Add a New Destination

To add a new destination to the project:

1. Open [`src/data/destinations.js`](file:///c:/Users/desde/Desktop/TravelTales/src/data/destinations.js).
2. Append a new object following the schema defined above.
3. Ensure:
   - `id` is globally unique.
   - Categories use the exact spelling: `"Spiritual"`, `"Adventure"`, `"Cultural"`, `"Nature"`, or `"Weekend Getaways"` to ensure proper badge colors.
   - `latitude` and `longitude` are valid coordinates so Leaflet renders the pin properly.
   - `estimatedDailyBudget` has values for `accommodation`, `food`, `localTransport`, and `entryTickets`.
4. Run `npm test` to verify that calculations and recommenders process the new destination correctly.
