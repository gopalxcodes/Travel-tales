-- ============================================================================
-- TravelTales Migration: 002_grant_destinations_permissions.sql
-- Description: Grants table-level SELECT privilege on public.destinations to
-- anon and authenticated PostgreSQL roles.
--
-- PostgreSQL Privilege vs RLS Architecture:
-- 1. Table Privilege (Coarse-grained): PostgreSQL requires table-level SELECT
--    privilege before evaluating Row Level Security. Without this GRANT, queries fail
--    immediately with error code 42501 ("permission denied for table destinations").
-- 2. Row Level Security (Fine-grained): RLS remains enabled. The existing policy
--    "destinations_select_public" restricts returned rows strictly to (is_published = TRUE).
--
-- Security Guarantee:
-- - Only SELECT is granted. No INSERT, UPDATE, or DELETE privileges are granted.
-- - Unpublished destinations (is_published = FALSE) remain hidden by RLS.
-- - No permissions are granted on private user tables (trips, activities, favorites).
-- ============================================================================

GRANT SELECT ON TABLE public.destinations TO anon, authenticated;