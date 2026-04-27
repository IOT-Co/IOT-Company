# TESTOGAUGE — Industrial IoT monitoring platform

Full-stack application: **Next.js** marketing + dashboard (TypeScript), **Django** REST API + real-time telemetry, **PostgreSQL**, **Redis**, **Celery**, **Django Channels** (WebSockets).

## Architecture

```mermaid
flowchart LR
  subgraph clients [Clients]
    Web[Next.js app]
    Devices[Devices and gateways]
  end
  subgraph backend [Django API]
    REST[DRF REST]
    WS[Channels WS]
    Cel[Celery workers]
  end
  Web --> REST
  Web --> WS
  Devices -->|HTTPS JSON ingest| REST
  REST --> PG[(PostgreSQL)]
  REST --> Redis[(Redis)]
  Cel --> PG
  Cel --> Redis
```

### Ingest flow (HTTP)

1. Device presents `X-Device-Key` (plaintext key shown once at device registration; stored hashed as `api_key_hash`).
2. `POST /api/iot/ingest/` with `device_serial`, ISO `timestamp`, `measurements` map, optional `battery`, `signal_strength`, `status`. Alias: top-level `serial` is accepted as `device_serial`.
3. Optional **vendor mapping**: `measurement_schema.ingest_mapping` or `Device.metadata.ingest_mapping` with `vendor_preset` (e.g. `shelly_ht`) and/or `vendor_keys` to fold top-level fields into `measurements` before validation (see `backend/apps/tg/docs/device_type_schema.md`).
4. Server validates, writes `TelemetryReading`, updates `Device.last_seen`, evaluates `ThresholdRule` rows, may create `Alert` rows.
5. Events are pushed to Channels groups `project_{id}`, `device_{id}`, and `alerts_company_{id}` for live dashboards.

**Ingest JSON error `code` values (reference):** `missing_device_serial`, `unknown_device` (404), `rate_limited` (429), `missing_device_key_header`, `no_credentials_issued`, `invalid_api_key` (401), `device_retired`, `device_draft` (403), plus DRF validation errors (400) and schema failures from the pipeline.

### Reports and exports

- **Sync CSV:** `GET /api/readings/export/?project=&device=&date_from=&date_to=` (JWT).
- **Async jobs:** `POST /api/export-jobs/` with `export_type` `csv` or `xlsx` and filter fields; Celery task `process_export_job` builds multi-sheet Excel (Summary, Readings, Alerts) or CSV.
- **Reports:** `POST /api/reports/` with `project`, optional `parameters`, `note_body`; Celery `generate_report_task` produces a PDF summary (ReportLab).

## Quick start (Docker)

```bash
docker compose up --build
```

- API: `http://localhost:8000`
- Postgres and Redis started automatically.
- Migrations run on API container start; `seed_demo` runs once (skipped if demo company already exists).

**Demo logins** (dashboard / API JWT, after `seed_demo`): `owner@testogauge.local` / `demo12345`, `engineer@testogauge.local` / `demo12345`. The demo **owner** is also a **Django superuser** (demo tenant only) and can sign into **`/admin/`** with the same email and password.

**Django admin** (`http://localhost:8000/admin/`): After `seed_demo`, use **`owner@testogauge.local` / `demo12345`**. Docker Compose also sets `SEED_DEV_SUPERUSER=1`, which ensures **`admin@testogauge.local` / `demo12345`**. Locally you can run `SEED_DEV_SUPERUSER=1 python manage.py seed_dev_superuser` or `python manage.py createsuperuser`. If admin login fails, run **`python manage.py seed_demo` again** (it upgrades the demo owner) or repair `admin@` with `SEED_DEV_SUPERUSER=1 python manage.py seed_dev_superuser`. To force-reset the dev admin password: **`SEED_DEV_SUPERUSER_RESET_PASSWORD=1`** with `SEED_DEV_SUPERUSER=1`.

**Note:** The API container runs **Daphne** (ASGI). Without static-file middleware, `/admin/` would load without styles; the app uses **WhiteNoise** so admin CSS/JS work the same as with `runserver`.

## Quick start (local, SQLite + no Redis)

Backend:

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export USE_SQLITE=1 CHANNEL_LAYER_IN_MEMORY=1 CELERY_TASK_ALWAYS_EAGER=1
python manage.py migrate
python manage.py seed_demo
# Optional second admin account + repair: SEED_DEV_SUPERUSER=1 python manage.py seed_dev_superuser
python manage.py runserver 8000
```

Frontend (project root):

```bash
cp .env.example .env.local
# Set AUTH_SECRET, then:
echo 'NEXT_PUBLIC_DJANGO_API_URL=http://127.0.0.1:8000' >> .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. Sign in with the demo owner email; the app uses Django JWT when `NEXT_PUBLIC_DJANGO_API_URL` is set (falls back to Prisma credentials if the API is unreachable).

### Quality gate (automated)

From the **repo root** (frontend):

| Check | Command |
| --- | --- |
| Production build | `npm run build` |
| ESLint | `npm run lint` |
| TypeScript | `npx tsc --noEmit` |
| Unit tests (Vitest) | `npm test` |
| JWT expiry helper (`node:test`) | `npx tsx --test src/lib/jwt-access-expiry.test.ts` |

From **`backend/`** with SQLite (no Postgres required for tests):

| Check | Command |
| --- | --- |
| System check | `USE_SQLITE=1 python manage.py check` |
| App tests | `USE_SQLITE=1 python manage.py test apps.tg` |

For parity with local quick start you can also set `CHANNEL_LAYER_IN_MEMORY=1` and `CELERY_TASK_ALWAYS_EAGER=1` when running Django during development; the test runner uses its own isolated database.

### Manual smoke checklist (release candidate)

Run these once before tagging a release (Django + Next.js up, demo or real tenant seeded):

- Sign in as a dashboard user and confirm the session holds (no “no Django API token” if the API is reachable).
- Open **Projects** (or the main project list) and confirm rows load without errors.
- Trigger one **AI** action that calls Django (e.g. monitoring summary or assistant) and confirm a success or expected error message—not a silent failure.
- Queue or open **Reports** (or exports) and confirm at least one job or list response returns.

### Django JWT and dashboard API calls

- **Start Django before signing in** so NextAuth can reach `POST /api/auth/login/` and store access/refresh tokens in the session.
- Set **`DJANGO_API_URL`** (and/or `NEXT_PUBLIC_DJANGO_API_URL`) in `.env.local` to the same base URL the Next.js **server** can use (e.g. `http://127.0.0.1:8000`). The server uses this for login and for **automatic refresh** of the access token (`POST /api/auth/refresh/`) before it expires (`JWT_ACCESS_MINUTES` on Django, default 60). Restart `npm run dev` after changing env.
- If the dashboard shows “no Django API token” while signed in, you used **Prisma-only** sign-in (Django was unreachable or not configured). Sign out and sign in again with Django running.
- After deploying or rotating secrets, sign in once; subsequent session updates refresh the access token without another full login (until the refresh token expires).

## Testing devices (real hardware or curl)

1. Run the API and web app (see **Quick start** above). For **Dashboard → Internal → Device provisioning**, sign in as a Django **staff** user (`is_staff` in Django admin, or a superuser).
2. Use **Add device** to create a device and capture the **plaintext API key** (shown once), or open **Connect** for an existing device and use **Generate key** / **Rotate key** to issue a new key.
3. On **Connect** (`/dashboard/admin/devices/<id>/connect`), copy the **curl** example, replace `X-Device-Key` with your key, and run it from any host that can reach `POST /api/iot/ingest/` (same JSON shape as production devices).
4. Or click **Send test telemetry** to run the same ingestion pipeline without curl (`ingest_source=test_tool`). This requires **`DJANGO_DEBUG=1`** or **`ALLOW_DEVICE_TEST_TELEMETRY=1`** on the server (disabled by default in production).
5. Confirm data on **Recent readings** on the Connect page, **Last seen** in the admin device registry, charts on **Device detail**, and optional **Django admin → Devices** (recent readings inline).

## Internal provisioning (summary)

1. Django admin or **Dashboard → Internal → Add device**: company → project → asset → device type → serial → generate API key.
2. After saving the key, use **acknowledge credentials** (wizard button “I saved the key”) so onboarding moves toward **`awaiting_first_data`** before first ingest.
3. First valid authenticated ingest sets the device **`active`** (see `Device.onboarding_state` help text and `telemetry_ingest_pipeline`).

## Threshold → alert (smoke test)

1. Create a `ThresholdRule` for your company scoped to the device (or project / device type) with a `measurement_key` that exists in the device type schema.
2. `POST /api/iot/ingest/` with a value that breaches the operator (e.g. `gt` / `pressure` above threshold).
3. Open **Dashboard → Alerts**; threshold breaches create alerts with `SmartAlertMetadata.source_type` = `threshold`.

## API overview

Authoritative routing lives in [`backend/apps/tg/urls.py`](backend/apps/tg/urls.py). Common groups:

| Area | Endpoints |
|------|-----------|
| **Health (no auth)** | `GET /api/health/` — liveness; `GET /api/ready/` — readiness (default DB `SELECT 1`, **503** if DB unreachable). For Kubernetes/load balancers. |
| **Auth** | `POST /api/auth/signup/`, `POST /api/auth/login/`, `POST /api/auth/refresh/`, `GET /api/auth/me/`, `POST /api/auth/change-password/` |
| **Invites & account** | `POST /api/auth/invite/`, `POST /api/auth/accept-invite/`, `POST /api/auth/password-reset/request/`, `POST /api/auth/password-reset/confirm/`, `POST /api/auth/verify-email/` |
| **Company directory** | `GET /api/company/users/` (tenant user list; used e.g. for alert assignment) |
| **IoT ingest** | `POST /api/iot/ingest/` (device API key), plus `.../iot/ingest/<vendor>/`, `.../iot/ingest/push/`, `.../iot/ingest/bridge/`, `.../iot/ingest/preview-normalize/`; `POST /api/ingest/` universal ingest |
| **CRUD (DRF router)** | `/api/companies/`, `/api/projects/`, `/api/assets/`, `/api/devices/`, `/api/device-types/`, `/api/readings/`, `/api/thresholds/`, `/api/alerts/`, `/api/notes/`, `/api/reports/`, `/api/export-jobs/` |
| **AI monitoring lists** | `/api/anomalies/` (GET/PATCH; `PATCH .../{id}/acknowledge/`, `.../dismiss/`); `/api/predictions/` (GET); `/api/summaries/` (GET) + `POST /api/summaries/generate/` (deterministic text, not the OpenAI route) |
| **Audit & scheduling** | `GET /api/audit-logs/`; `/api/scheduled-reports/` (list/create/update/delete) |
| **Outgoing webhooks** | `/api/webhooks/` CRUD; `GET /api/webhooks/{id}/deliveries/` delivery log |
| **Alert actions** | `PATCH /api/alerts/{id}/acknowledge/`, `PATCH .../resolve/`, `PATCH .../assign/` |
| **Device actions** | `GET .../devices/{id}/latest/`, `.../readings/`, `.../connection-instructions/`, `.../provisioning-history/`; `POST .../rotate-key/`, `.../generate-key/`, `.../acknowledge-credentials/`, `.../retire/`, `.../send-test-telemetry/`; `GET /api/devices/attention-summary/` |
| **Exports** | `GET /api/readings/export/`, `POST /api/export-jobs/`, `GET /api/export/csv/`, `GET /api/export/report/` |
| **Reports** | `POST /api/reports/` (queues Celery PDF); list/detail/download via `/api/reports/` |
| **AI (OpenAI, backend only)** | `POST /api/ai/summaries/generate/`, `POST /api/ai/alerts/<id>/explain/`, `POST /api/ai/reports/draft/`, `POST /api/ai/assistant/query/`, `POST /api/ai/analyze/`; legacy `POST /api/assistant/query/`. Set `OPENAI_API_KEY` in `backend/.env`; never in Next.js public env. |
| **Billing** | `GET /api/billing/plan/`; `POST /api/billing/stripe-webhook/` (`STRIPE_WEBHOOK_SECRET`; subscription `metadata.company_id` = Django company pk); `POST /api/billing/portal-session/` (Stripe Customer Portal) |
| **Onboarding & insights** | `GET /api/onboarding/status/`, `POST /api/onboarding/seed-sample/`, `GET /api/dashboard/insights/` |

For RBAC, async jobs (Celery), and Stripe smoke steps, use the manual checklist **[`docs/backend-verification-checklist.md`](docs/backend-verification-checklist.md)**.

### OpenAI intelligence layer

- **Architecture:** The browser and Next.js app call **only Django** (`/api/ai/…` with JWT). Django gathers scoped aggregates from Postgres, calls OpenAI with the official Python SDK, and returns prose or structured JSON. Thresholds, ingest validation, and telemetry processing stay **deterministic**; the model is used for summaries, explanations, report narrative drafts, and the dashboard assistant.
- **Env (Django):** `OPENAI_API_KEY` in `backend/.env` or the Django process (required for live LLM; root `.env.local` is **not** read by Django). If unset, summaries return a safe error body and the assistant falls back to rule-based answers—**OpenAI usage stays at zero**. Optional: `OPENAI_MODEL_DEFAULT` (default `gpt-4o-mini`), `OPENAI_MODEL_PREMIUM` (default `gpt-4o`, report draft), `OPENAI_TIMEOUT_SECONDS`, `OPENAI_MAX_OUTPUT_TOKENS`. Run `python manage.py verify_openai` to confirm the key is visible; `OPENAI_LIVE_TEST=1 python manage.py verify_openai --live` for one real completion.
- **PDF reports:** Optional `parameters.ai_draft` on `POST /api/reports/` merges AI draft sections into the Celery-built PDF (see `generate_report_task`). The backend still renders the file; OpenAI only supplies text.
- **Security:** If an API key is ever exposed (e.g. in chat or a commit), **rotate it immediately** in the OpenAI dashboard.

### WebSockets

Connect with JWT query param: `ws://localhost:8000/ws/project/<id>/?token=<access_jwt>` (same for `/ws/device/<id>/`, `/ws/alerts/`).

## Django admin

- **URL:** same host as the API, path **`/admin/`** (e.g. `http://127.0.0.1:8000/admin/`).
- **Demo (after `seed_demo`):** **`owner@testogauge.local` / `demo12345`** — superuser for the demo company only.
- **Dedicated dev admin:** **`admin@testogauge.local` / `demo12345`** when `SEED_DEV_SUPERUSER=1` runs (Docker `api` service, or run the command locally).
- **Manual:** `python manage.py createsuperuser` (email + password).
- **Troubleshooting:** “Please enter the correct email and password for a staff account” usually means the user is not staff/superuser or the password is wrong. Run **`python manage.py seed_demo`** again to promote the demo owner, or **`SEED_DEV_SUPERUSER=1 python manage.py seed_dev_superuser`** to create/repair `admin@`. Use **`SEED_DEV_SUPERUSER_RESET_PASSWORD=1`** with `SEED_DEV_SUPERUSER=1` to reset `admin@` to `demo12345`.

```bash
cd backend && source .venv/bin/activate
export USE_SQLITE=1  # or use Postgres env
python manage.py seed_demo
# Optional: SEED_DEV_SUPERUSER=1 python manage.py seed_dev_superuser
python manage.py runserver
```

Open `/admin/`.

## Frontend-only / Prisma fallback

If `NEXT_PUBLIC_DJANGO_API_URL` is **not** set, sign-in uses the existing Prisma user store (`DATABASE_URL`, `npx prisma db push`). Dashboard projects list falls back to built-in mock IoT data.

## Deployment targets

| Mode | Django API | Billing page | Auth |
|------|------------|--------------|------|
| **Demo / pilot** | On (recommended) | Owners get real project/device/seat counts; plan labels from env or `Company.billing_meta`; optional Stripe webhook | Django JWT via NextAuth |
| **Frontend-only** | Off | Static demo KPIs on `/dashboard/billing` for layout reference | Prisma credentials |
| **Production SaaS** | On with TLS, Redis, Celery | Set `STRIPE_WEBHOOK_SECRET` and Stripe endpoint URL; tune `BILLING_MAX_*` limits; use subscription metadata `company_id` | Harden JWT, add email flows as needed |

Django-only env vars for billing (see `.env.example`): `STRIPE_WEBHOOK_SECRET`, optional `STRIPE_SECRET_KEY`, `BILLING_PLAN_SLUG`, `BILLING_PLAN_DISPLAY_NAME`, `BILLING_MAX_PROJECTS`, `BILLING_MAX_DEVICES`, `BILLING_MAX_SEATS`, and subscription display strings `BILLING_MONTHLY_LABEL`, `BILLING_SETUP_LABEL`, `BILLING_NEXT_INVOICE_LABEL`.

## Production notes

- Set strong `DJANGO_SECRET_KEY`, real `POSTGRES_*`, `REDIS_*`, `CORS_ALLOWED_ORIGINS`, and `JWT_*` lifetimes.
- Set `NEXT_PUBLIC_DJANGO_API_URL` / server-side `DJANGO_API_URL` and `AUTH_SECRET` for NextAuth.
- Optional: `IOT_INGEST_RATE_LIMIT_PER_MINUTE` (e.g. `120`) to limit `POST /api/iot/ingest/` per IP and device; `0` disables.
- Keep `ALLOW_DEVICE_TEST_TELEMETRY=0` unless staff need the Connect page test button on a non-debug deployment.
- Use TLS (`wss://`) for WebSockets; avoid long-lived tokens in query strings in untrusted networks (prefer short-lived tickets in production).
- Run Gunicorn for WSGI-only workloads or Daphne/Uvicorn for ASGI (Channels).
- Serve `MEDIA_ROOT` via object storage or a reverse proxy in production.

See **`.env.example`** at the repo root for variable names.

For a concise go-live matrix (NextAuth, Django URLs, contact delivery, Stripe, OpenAI), see **[`docs/production-checklist.md`](docs/production-checklist.md)** and run **`scripts/check-production-env.sh`** (optionally with `--strict` to fail if `AUTH_SECRET` is missing).

## Repo layout

- `src/` — Next.js app (marketing, dashboard, NextAuth).
- `backend/` — Django project (`config/`, app `apps.tg`).
- `docker-compose.yml` — Postgres, Redis, API, Celery worker.

## B2B marketing site (industrial Testogauge)

Public marketing routes under `src/app/(marketing)/` use the **B2B shell**: utility bar, header, footer, and scoped styles (`src/styles/b2b-marketing.css`). Typography is **Manrope** + **Syne** (loaded in the marketing layout only).

### Pages

| Route | Source |
|-------|--------|
| `/` | `src/app/(marketing)/page.tsx` + `src/components/b2b-marketing/B2BMarketingHome.tsx` |
| `/sectors/mining-tailings` | `src/app/(marketing)/sectors/mining-tailings/page.tsx` |
| `/products/sensors` | `src/app/(marketing)/products/sensors/page.tsx` |
| `/services` | `src/app/(marketing)/services/page.tsx` |
| `/projects/tailings-dam-monitoring` | `src/app/(marketing)/projects/tailings-dam-monitoring/page.tsx` |

### Content and branding

- Copy and structured data: **`src/lib/b2b-marketing/`** (`site.ts`, `home.ts`, `sector-mining.ts`, `products-sensors.ts`, `services-page.ts`, `project-tailings.ts`).
- Shared UI: **`src/components/b2b-marketing/`** (header, footer, CTA banner, breadcrumb, cards, product catalog client view).

### Swapping placeholders

- **Partner logos** (homepage): edit the “Partner logo” strip in `B2BMarketingHome.tsx` or replace the mapped boxes with `<Image src="/images/partners/…" />` after adding files under `public/images/partners/`.
- **Social URLs**: `B2B_FOOTER.social` in `src/lib/b2b-marketing/site.ts`.

### Local setup

```bash
npm install
npm run dev
```

Open **http://localhost:3000**. Marketing pages do not require Django for static rendering; dashboard and API features still need the backend when used.

### Deploying (Vercel)

- Framework preset: **Next.js**. Root directory: repo root. Build: `npm run build` (runs `prisma generate` then `next build`).
- Set the same env vars as in **`.env.example`** (`AUTH_SECRET`, database URL, optional `DJANGO_API_URL` for dashboard).
- Node **18.x or 20.x** recommended.

### Deploying (Netlify)

- Use the official **Next.js** runtime: install **`@netlify/plugin-nextjs`** and set build command `npm run build`, publish directory `.next` (follow Netlify’s current Next docs for the adapter).
- Ensure Node version matches the Vercel note above.

The repository targets **Next.js 16** (App Router) for compatibility with the rest of the stack; marketing patterns match Next 14+ App Router conventions.
