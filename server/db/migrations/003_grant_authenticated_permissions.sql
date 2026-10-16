-- ============================================================================
-- TravelTales Migration: 003_grant_authenticated_permissions.sql
-- Description: Grants table-level DML privileges to the "authenticated" PostgreSQL role
-- for user-scoped tables, and public SELECT on reviews to anon.
--
-- Security Note:
-- PostgreSQL requires table-level privileges before Row Level Security (RLS) is evaluated.
-- All Row Level Security policies remain 100% active and enforced:
-- - trips: strictly owner-only (auth.uid() = user_id)
-- - itinerary_activities: strictly verified trip owner-only
-- - profiles: strictly user-only (auth.uid() = id)
-- - favorites: strictly user-only (auth.uid() = user_id)
-- - reviews: public select, author-only modify (auth.uid() = user_id)
-- ============================================================================

-- 1. User Profiles
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.profiles TO authenticated;

-- 2. Trips (Owner scoped via RLS)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.trips TO authenticated;

-- 3. Itinerary Activities (Trip owner scoped via RLS)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.itinerary_activities TO authenticated;

-- 4. Favorites (Owner scoped via RLS)
GRANT SELECT, INSERT, DELETE ON TABLE public.favorites TO authenticated;

-- 5. Reviews (Public read, author-only write via RLS)
GRANT SELECT ON TABLE public.reviews TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.reviews TO authenticated;
