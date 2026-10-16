-- ============================================================================
-- TravelTales Phase 3: Initial Database Schema Migration
-- Version: 001_initial_schema.sql
-- Description: Core tables, constraints, foreign keys, indexes, triggers, and Row Level Security (RLS) policies.
-- Safe & Idempotent: Uses IF NOT EXISTS and guarded policies for safe execution.
-- ============================================================================

-- 0. Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Helper Function: Automatic updated_at timestamp maintenance
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- TABLE 1: profiles
-- Tied directly to Supabase Auth (auth.users).
-- Stores user display profile, preferences, and personal defaults.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT DEFAULT '',
  home_city TEXT DEFAULT '',
  preferences JSONB NOT NULL DEFAULT '{"dietary": "Any", "budget_tier": "Moderate", "travel_pace": "moderate"}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger to auto-create profile when a user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- TABLE 2: destinations
-- Master catalogue of Indian travel destinations.
-- Slugs match existing frontend IDs (e.g. 'mathura', 'jaipur', 'rishikesh', 'munnar')
-- Contains explicit price and timing disclaimers for user transparency.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.destinations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  categories TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL CHECK (lat >= -90 AND lat <= 90),
  lng DOUBLE PRECISION NOT NULL CHECK (lng >= -180 AND lng <= 180),
  recommended_duration_days INTEGER NOT NULL DEFAULT 2 CHECK (recommended_duration_days >= 1),
  budget_tier TEXT NOT NULL DEFAULT 'Moderate' CHECK (budget_tier IN ('Budget', 'Moderate', 'Luxury')),
  estimated_daily_budget_inr JSONB NOT NULL DEFAULT '{"accommodation": 0, "food": 0, "transport": 0, "tickets": 0, "total": 0}'::jsonb,
  best_time_to_visit TEXT NOT NULL,
  how_to_reach TEXT NOT NULL,
  local_food TEXT[] NOT NULL DEFAULT '{}',
  travel_tips TEXT[] NOT NULL DEFAULT '{}',
  child_friendly_score INTEGER NOT NULL DEFAULT 3 CHECK (child_friendly_score BETWEEN 1 AND 5),
  senior_friendly_score INTEGER NOT NULL DEFAULT 3 CHECK (senior_friendly_score BETWEEN 1 AND 5),
  default_intensity TEXT NOT NULL DEFAULT 'moderate' CHECK (default_intensity IN ('relaxed', 'moderate', 'intense')),
  accessibility_summary TEXT DEFAULT '',
  suitable_for_children_under_5 BOOLEAN NOT NULL DEFAULT TRUE,
  interest_tags TEXT[] NOT NULL DEFAULT '{}',
  attractions JSONB NOT NULL DEFAULT '[]'::jsonb,
  price_disclaimer TEXT NOT NULL DEFAULT 'All costs, ticket fees, opening hours, and travel times are indicative planning estimates and not real-time quotes.',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_destinations_updated_at ON public.destinations;
CREATE TRIGGER trg_destinations_updated_at
  BEFORE UPDATE ON public.destinations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- TABLE 3: trips
-- User trip plans, dates, traveller roster, packing checklist, notes, and expenses.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  travellers INTEGER NOT NULL DEFAULT 1 CHECK (travellers >= 1),
  traveller_names TEXT[] NOT NULL DEFAULT '{}',
  destination_ids TEXT[] NOT NULL DEFAULT '{}',
  checklist JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT NOT NULL DEFAULT '',
  expenses JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('draft', 'planned', 'active', 'completed', 'cancelled')),
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_trip_dates CHECK (end_date >= start_date)
);

DROP TRIGGER IF EXISTS trg_trips_updated_at ON public.trips;
CREATE TRIGGER trg_trips_updated_at
  BEFORE UPDATE ON public.trips
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- TABLE 4: itinerary_activities
-- Structured day-by-day itinerary schedule linked to a trip and user.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.itinerary_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL CHECK (day_number >= 1),
  activity_order INTEGER NOT NULL DEFAULT 0 CHECK (activity_order >= 0),
  title TEXT NOT NULL CHECK (length(trim(title)) > 0),
  start_time TEXT DEFAULT '09:00',
  duration_minutes INTEGER NOT NULL DEFAULT 60 CHECK (duration_minutes >= 0),
  cost_inr NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (cost_inr >= 0),
  category TEXT NOT NULL DEFAULT 'Sightseeing',
  destination_id TEXT REFERENCES public.destinations(id) ON DELETE SET NULL,
  destination_name TEXT DEFAULT '',
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_itinerary_activities_updated_at ON public.itinerary_activities;
CREATE TRIGGER trg_itinerary_activities_updated_at
  BEFORE UPDATE ON public.itinerary_activities
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- TABLE 5: favorites
-- Destination bookmarking for authenticated users.
-- Prevents duplicate favorites per user through a unique compound constraint.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  destination_id TEXT NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_user_destination_favorite UNIQUE (user_id, destination_id)
);

-- ============================================================================
-- TABLE 6: reviews
-- Destination reviews written by authenticated users.
-- Validates content length, score boundaries, and enforces 1 review per user/destination.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id TEXT NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL CHECK (length(trim(content)) >= 5),
  visit_month TEXT DEFAULT '',
  traveller_type TEXT DEFAULT 'Solo' CHECK (traveller_type IN ('Solo', 'Couple', 'Family with Kids', 'Friends', 'Senior Travellers')),
  is_verified_visit BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_user_destination_review UNIQUE (destination_id, user_id)
);

DROP TRIGGER IF EXISTS trg_reviews_updated_at ON public.reviews;
CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_destinations_state ON public.destinations(state);
CREATE INDEX IF NOT EXISTS idx_destinations_budget ON public.destinations(budget_tier);
CREATE INDEX IF NOT EXISTS idx_destinations_categories ON public.destinations USING GIN(categories);
CREATE INDEX IF NOT EXISTS idx_destinations_interest_tags ON public.destinations USING GIN(interest_tags);

CREATE INDEX IF NOT EXISTS idx_trips_user_id ON public.trips(user_id);
CREATE INDEX IF NOT EXISTS idx_trips_user_status ON public.trips(user_id, status);

CREATE INDEX IF NOT EXISTS idx_activities_trip_id ON public.itinerary_activities(trip_id);
CREATE INDEX IF NOT EXISTS idx_activities_trip_day ON public.itinerary_activities(trip_id, day_number, activity_order);

CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON public.favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user_dest ON public.favorites(user_id, destination_id);

CREATE INDEX IF NOT EXISTS idx_reviews_destination_id ON public.reviews(destination_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON public.reviews(user_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 1. Profiles Policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;
CREATE POLICY "profiles_delete_own" ON public.profiles
  FOR DELETE USING (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 2. Destinations Policies (Public Read, Admin Write)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "destinations_select_public" ON public.destinations;
CREATE POLICY "destinations_select_public" ON public.destinations
  FOR SELECT USING (is_published = TRUE);

-- Grant minimum table-level SELECT privilege required for PostgreSQL RLS evaluation
GRANT SELECT ON TABLE public.destinations TO anon, authenticated;
-- (INSERT, UPDATE, DELETE default to denied for authenticated/anon roles; only service role can modify)

-- ----------------------------------------------------------------------------
-- 3. Trips Policies (Strictly private by default to owner)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "trips_select" ON public.trips;
CREATE POLICY "trips_select" ON public.trips
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "trips_insert_own" ON public.trips;
CREATE POLICY "trips_insert_own" ON public.trips
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "trips_update_own" ON public.trips;
CREATE POLICY "trips_update_own" ON public.trips
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "trips_delete_own" ON public.trips;
CREATE POLICY "trips_delete_own" ON public.trips
  FOR DELETE USING (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. Itinerary Activities Policies (Strictly bound to trip owner)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "activities_select" ON public.itinerary_activities;
CREATE POLICY "activities_select" ON public.itinerary_activities
  FOR SELECT USING (
    auth.uid() = user_id AND
    EXISTS (SELECT 1 FROM public.trips WHERE trips.id = itinerary_activities.trip_id AND trips.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "activities_insert_own" ON public.itinerary_activities;
CREATE POLICY "activities_insert_own" ON public.itinerary_activities
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (SELECT 1 FROM public.trips WHERE trips.id = itinerary_activities.trip_id AND trips.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "activities_update_own" ON public.itinerary_activities;
CREATE POLICY "activities_update_own" ON public.itinerary_activities
  FOR UPDATE USING (
    auth.uid() = user_id AND
    EXISTS (SELECT 1 FROM public.trips WHERE trips.id = itinerary_activities.trip_id AND trips.user_id = auth.uid())
  ) WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (SELECT 1 FROM public.trips WHERE trips.id = itinerary_activities.trip_id AND trips.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "activities_delete_own" ON public.itinerary_activities;
CREATE POLICY "activities_delete_own" ON public.itinerary_activities
  FOR DELETE USING (
    auth.uid() = user_id AND
    EXISTS (SELECT 1 FROM public.trips WHERE trips.id = itinerary_activities.trip_id AND trips.user_id = auth.uid())
  );

-- ----------------------------------------------------------------------------
-- 5. Favorites Policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "favorites_select_own" ON public.favorites;
CREATE POLICY "favorites_select_own" ON public.favorites
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "favorites_insert_own" ON public.favorites;
CREATE POLICY "favorites_insert_own" ON public.favorites
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "favorites_delete_own" ON public.favorites;
CREATE POLICY "favorites_delete_own" ON public.favorites
  FOR DELETE USING (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 6. Reviews Policies
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "reviews_select_public" ON public.reviews;
CREATE POLICY "reviews_select_public" ON public.reviews
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "reviews_insert_own" ON public.reviews;
CREATE POLICY "reviews_insert_own" ON public.reviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "reviews_update_own" ON public.reviews;
CREATE POLICY "reviews_update_own" ON public.reviews
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "reviews_delete_own" ON public.reviews;
CREATE POLICY "reviews_delete_own" ON public.reviews
  FOR DELETE USING (auth.uid() = user_id);
