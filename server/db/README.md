# TravelTales Phase 3: Database Schema & Migration Guide

This directory contains version-controlled, non-destructive SQL files for our Supabase PostgreSQL database.

---

## 📁 Files Overview

1. [001_initial_schema.sql](file:///c:/Users/desde/Desktop/TravelTales/server/db/migrations/001_initial_schema.sql)
   - **6 Tables**:
     - `profiles`: Linked to Supabase Auth (`auth.users`), stores user names, avatars, and travel preferences.
     - `destinations`: Catalogue of Indian travel destinations with categories, coordinates, and family/senior scores.
     - `trips`: User trip plans, dates, traveller rosters, packing checklists, and expenses.
     - `itinerary_activities`: Day-by-day scheduled activities per trip.
     - `favorites`: Destination bookmarks linked to user profiles.
     - `reviews`: Community destination reviews with ratings (1–5) and traveller tags.
   - **Security**: Row Level Security (RLS) enabled on all 6 tables with restrictive policies.
   - **Integrity**: Foreign keys with `ON DELETE CASCADE` / `SET NULL`, check constraints, and performance indexes.
   - **Automation**: Triggers to auto-provision profiles on user signup and update `updated_at` timestamps.

2. [001_sample_destinations.sql](file:///c:/Users/desde/Desktop/TravelTales/server/db/seeds/001_sample_destinations.sql)
   - 4 representative Indian destinations (`mathura`, `jaipur`, `rishikesh`, `munnar`).
   - Every destination and attraction is explicitly labeled with planning disclaimers (*"All costs, ticket fees, opening hours, and travel times are indicative planning estimates and not real-time quotes"*).
   - Idempotent: Uses `ON CONFLICT (id) DO UPDATE` so it can be safely re-run without duplicate entries.

---

## 🚀 How to Review and Apply in Supabase SQL Editor

Follow these simple steps to apply the schema safely:

### Step 1: Open Supabase SQL Editor
1. Log in to your [Supabase Dashboard](https://supabase.com/dashboard).
2. Open your project: **TravelTales** (`https://wivghwpcpxmeyonjpdsr.supabase.co`).
3. Click on the **SQL Editor** icon in the left navigation sidebar (looks like `>_`).

### Step 2: Apply the Schema (`001_initial_schema.sql`)
1. In SQL Editor, click **+ New query**.
2. Copy the entire contents of [001_initial_schema.sql](file:///c:/Users/desde/Desktop/TravelTales/server/db/migrations/001_initial_schema.sql).
3. Paste it into the editor and click **Run** (green button or `Ctrl+Enter`).
4. You should see: `Success. No rows returned`.

### Step 3: Seed Sample Destinations (`001_sample_destinations.sql`)
1. Click **+ New query**.
2. Copy the contents of [001_sample_destinations.sql](file:///c:/Users/desde/Desktop/TravelTales/server/db/seeds/001_sample_destinations.sql).
3. Paste it into the editor and click **Run**.
4. You should see: `Success. Inserted 4 rows`.

---

## 🔍 Verification Queries

Run this quick verification query in the Supabase SQL Editor to confirm table creation and Row Level Security:

```sql
SELECT 
  tablename,
  rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'destinations', 'trips', 'itinerary_activities', 'favorites', 'reviews')
ORDER BY tablename;
```

**Expected Result:**
All 6 tables appear with `rls_enabled: true`.

To verify the seeded destinations:
```sql
SELECT id, name, state, budget_tier, price_disclaimer FROM public.destinations;
```

**Expected Result:**
4 destinations (`mathura`, `jaipur`, `rishikesh`, `munnar`) with their state, budget tier, and planning disclaimer.
