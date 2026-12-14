-- Run once as the table owner after bootstrap. Provision a separate login
-- with membership in trail_runtime. Never grant it ownership or BYPASSRLS.
BEGIN;
CREATE ROLE trail_runtime NOLOGIN NOSUPERUSER NOBYPASSRLS;
GRANT USAGE ON SCHEMA public TO trail_runtime;
GRANT SELECT, INSERT, DELETE ON public.trips TO trail_runtime;
GRANT USAGE ON SEQUENCE public.trips_id_seq TO trail_runtime;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
CREATE POLICY trail_runtime_access ON public.trips TO trail_runtime USING (true);
-- A restrictive policy also constrains any existing permissive policies.
CREATE POLICY trail_runtime_owner ON public.trips AS RESTRICTIVE TO trail_runtime
    USING (user_id = nullif(current_setting('trail.user_id', true), ''))
    WITH CHECK (user_id = nullif(current_setting('trail.user_id', true), ''));
COMMIT;
