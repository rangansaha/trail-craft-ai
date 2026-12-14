# Trail Craft AI security and rollout

## Before production

1. Build from a clean checkout. Keep backend credentials in the hosting secret manager. The browser needs only NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (publishable or legacy anon). Never use a service role, signing secret, database URL or Gemini key in a browser variable. Rotate any credentials previously published or copied to logs. Check provider usage and set a Gemini quota.
2. On Supabase, enforce at least 12 characters, enable email verification and leaked password checks where available, restrict redirect URLs to the real site and configure Auth throttling. Passwords go directly to Supabase Auth for hashing. The browser minimum alone can be bypassed. Require MFA for dashboard administrators. The app has no admin API. Never authorize from editable user metadata.
3. Set SUPABASE_URL to the issuing project origin. Prefer asymmetric signing keys. Set SUPABASE_JWT_SECRET only for legacy HS256. Offline verification accepts valid access tokens until expiry, so set a suitable session lifetime.
4. Set CORS_ORIGINS to exact HTTPS frontend origins, comma-separated without trailing slashes. The local default only allows localhost and 127.0.0.1 on port 3000. Use HTTPS for both APIs, redirect HTTP at the edge and run Next in production mode. Run Uvicorn without reload or debug. Trust forwarded addresses only from the actual reverse proxy.
5. Apply a shared gateway limit and concurrent stream cap across replicas. In-process limits reset on restart. Per client IP per worker, 120 requests, 30 weather lookups and six combined planning POSTs are allowed per rolling minute. Guest generation is public and consumes quota. CORS only affects browsers. Limit body sizes and timeouts at the edge too.
6. Sign in as two separate staging users, generate and stream plans, verify list and delete isolation, switch accounts, then sign out. Check response headers, login redirects, media and CSP in the deployed browser. Check provider logs without recording tokens, request bodies or database connection strings.

## PostgreSQL

Back up and test in staging first. The application expects public.trips. Bootstrap with a trusted schema owner using DB_BOOTSTRAP=true. This enables RLS and revokes direct table privileges from PUBLIC, anon and authenticated. Check any other clients that previously queried trips directly. Verify the boot completed successfully. A database outage still permits guest-only operation.

Run backend/runtime_role.sql once as the owner with role creation permission. Verify the sequence name for existing schemas. Create a separate login with membership in trail_runtime and no other grants, object ownership, superuser or BYPASSRLS. Use that login in the backend DATABASE_URL and set DB_BOOTSTRAP=false. Require TLS and prefer sslmode=verify-full with a trusted CA. Never share this login with end users. The application sets trail.user_id only within each transaction using the verified subject. The role policy adds a second ownership check to the parameterized API queries. Owner and BYPASSRLS connections bypass this protection.

Review existing policies, inherited privileges, views and privileged functions exposed through Supabase. Verify anon and authenticated cannot directly select or change trips. Confirm backups, recovery and access logs. The schema script does not inspect unrelated tables.

## Release checks

Run from frontend on a connected machine.

```sh
npm ci
npm audit
npm outdated
npm run lint
npx tsc --noEmit
npm run build
```

Run from backend in a fresh environment against a disposable PostgreSQL database. Avoid pointing tests at production. The live generation suite is opt-in and can spend quota.

```sh
python -m pip install -r requirements-dev.txt
python -m pip check
python -m pip install pip-audit
python -m pip_audit -r requirements-dev.txt
python -m pytest -m "not live"
```

Run a redacted secret scan on a clone with all remote refs, for example `gitleaks git --redact --log-opts="--all"`. Inspect provider build logs and deployment history separately. Revoke any real leaked credential first. Coordinate any history cleanup with collaborators.
