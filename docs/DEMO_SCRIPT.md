# TravelTales — 2-Minute Judge Demo Script

This script provides a structured, timed walkthrough for presenting TravelTales to hackathon judges or evaluators.

---

## ⏱️ Presentation Timeline (Total: 120 seconds)

### [0:00 – 0:20] Hook & Landing Page
- **Action:** Open `http://localhost:5173/` in full-screen desktop view.
- **Narrative:**
  > *"Good morning judges! This is TravelTales, an all-in-one local tourism and intelligent trip planning platform built for Hackathon Problem A9. Notice our editorial typography, responsive design, and curated palette designed to feel like a funded travel startup."*
- **Action:** Type *"Mathura"* into the hero search bar and hit Enter.

---

### [0:20 – 0:40] Discovery, Filters & Honest Pricing
- **Action:** The browser lands on `/destinations` with "Mathura" filtered.
- **Narrative:**
  > *"Here in Discovery, we feature 10 rich regional destinations with multi-select category chips, duration filters, and budget tiers. Notice the transparent badge on every price: 'Illustrative estimates only, not live prices'—we maintain complete engineering honesty."*
- **Action:** Click on the heart icon on Jaipur to favorite it, then open the detail modal for Mathura to showcase the attractions, local foods, and user reviews. Click **"Add to trip plan"**.

---

### [0:40 – 1:00] Interactive Trip Planner & Dynamic Budget
- **Action:** Navigate to `/planner` (or click "Go to Planner").
- **Narrative:**
  > *"Our interactive planner supports custom date ranges and 1 to 20 travelers. As we choose dates and add destinations, the day-wise timeline is automatically generated."*
- **Action:** Click **"Suggest an itinerary"**. Point to the sticky Budget Summary panel on the right.
- **Narrative:**
  > *"Our dynamic budget calculator breaks down accommodation with transparent room assumptions, daily food, local transit, and attraction entry fees with live Intl INR formatting."*

---

### [1:00 – 1:20] Real-Time Schedule Conflict Checker
- **Action:** Click **"Add activity"** on Day 1 at 10:00 AM (overlapping with an existing 10:30 AM temple visit).
- **Narrative:**
  > *"Notice what happens immediately: our real-time Conflict Checker flags the overlapping time slot with a high-visibility warning badge. It calculates Haversine straight-line distances and transit buffers between consecutive attractions."*
- **Action:** Click the **"Shift +30 min"** quick-fix button on the warning card to instantly resolve the schedule conflict.

---

### [1:20 – 1:40] Group Expense Splitter & Settlement Algorithm
- **Action:** Switch to the **"Split costs"** tab inside the planner.
- **Narrative:**
  > *"Group travel often leads to messy math. Our Expense Splitter handles unequal contributions, multiple payers, and 5 split modes—from exact percentages to weighted shares—all calculated in integer paise to avoid rounding drift."*
- **Action:** Add a ₹3,000 dinner expense paid by Traveller 1 split unequally. Point to the **"Who owes whom"** settlement card.
- **Narrative:**
  > *"Our greedy debt-simplification algorithm generates minimal direct transfers, and you can copy the summary directly to WhatsApp or clipboard."*

---

### [1:40 – 1:50] Transparent Family-Friendly Planner
- **Action:** Click on the **"Family & group"** tab.
- **Narrative:**
  > *"Instead of fake black-box AI claims, our Family-Friendly planner uses a transparent, rule-based scoring algorithm. When traveling with toddlers or seniors, it enforces physical intensity exclusions and explains exactly WHY each attraction was suggested."*

---

### [1:50 – 2:00] Interactive Map, Export & Responsible Demo
- **Action:** Navigate to `/map` to show the responsive Leaflet OpenStreetMap with custom category-colored pins. Then click **"Export trip"** to show Print PDF, Markdown, and standalone HTML download options.
- **Narrative:**
  > *"Finally, we offer one-click offline exports. In our booking flow, we feature persistent demo banners and an educational panel explaining why production booking requires certified inventory APIs."*
- **Closing:** *"TravelTales answers all 9 core requirements plus 3 advanced features, backed by 26 unit tests and zero lint errors. Thank you!"*

---

## 🛡️ Offline / Internet Fallback Plan
- **Map Tiles:** If the venue Wi-Fi fails, Leaflet gracefully displays cached tiles or falls back to the responsive destination list view.
- **App Functionality:** All planner features, conflict checks, expense math, family algorithms, and localStorage operate **100% locally and offline**.
