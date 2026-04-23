# Backend staging verification (manual)

Run this checklist against a real deployment (or local Docker stack with Postgres, Redis, Celery worker, and Next.js) before trusting production behavior. It complements automated tests under `backend/apps/tg/tests/`.

## RBAC and sensitive UI

1. **Viewer role** — Sign in as a user with `role=viewer`. Confirm **write actions** fail with **403** (or equivalent) when calling the API directly (e.g. create project, rotate device key, create threshold). The Next.js dashboard may still show nav links; the API must enforce scope.
2. **Owner vs engineer** — As **owner**, open **Billing** and trigger **Stripe Customer Portal** if configured; as **engineer**, confirm portal or plan details match your policy (403 or read-only where intended).
3. **Staff / internal provisioning** — Non-staff users must not successfully call staff-only device admin actions (e.g. provisioning wizards hitting endpoints that require `is_staff`). Verify in Network tab or with `curl` + JWT.
4. **Company isolation** — User in company A must not **GET/PATCH** resources in company B (projects, devices, alerts). Spot-check IDs from another tenant in the URL.

## Celery, exports, and reports

1. **Worker up** — Queue an **export job** or **report** from the dashboard; confirm the job reaches **completed** and the file or download is available.
2. **Worker down** — Stop the Celery worker (leave API running). Repeat the same action. Confirm the UI shows a **clear failure or stuck state** (not a silent success). Note the behavior you observe so support docs stay accurate.
3. **Redis down** — If the stack uses Redis for Celery broker, stopping Redis should surface errors; confirm the deployment does not return misleading 200s for async work.

## Auth and account flows

1. **Invite** — Create invite, accept with a fresh user, confirm role and company assignment.
2. **Password reset** — Request and confirm reset using your email backend (console vs SMTP).
3. **Email verification** — Complete verify flow from the link if enabled for new signups.

## Billing (if Stripe is configured)

1. **Webhook** — Send a test event from Stripe CLI or dashboard; confirm `POST /api/billing/stripe-webhook/` returns **2xx** with valid signature and updates tenant metadata as expected.
2. **Portal** — Session creation returns a URL and the portal loads for an owner.

## Operations

1. **Health probes** — `GET /api/health/` → **200** `{ "status": "ok" }`. `GET /api/ready/` → **200** when DB is reachable, **503** when the database is unavailable (simulate by misconfiguring `DATABASES` in a throwaway env only).

Record findings and any gaps in ticket notes; fix permission classes or UI messaging as needed.
