# Production environment checklist

Use this before go-live. Variable names match the repo root **`.env.example`**. Run **`scripts/check-production-env.sh`** locally to print a quick pass/fail-style report (non-destructive).

## Next.js (`.env.local` / hosting secrets)

| Variable | Required | Purpose |
|----------|----------|---------|
| `AUTH_SECRET` | **Yes** (prod) | NextAuth signing. Dev uses a placeholder if unset; production must set a strong secret (e.g. `openssl rand -base64 32`). |
| `NEXT_PUBLIC_DJANGO_API_URL` | If using Django from the browser | Public API base; CORS on Django must allow the app origin. |
| `DJANGO_API_URL` | If using Django from the Next server | Login, JWT refresh, server-side API calls—must be reachable from the Next.js process (internal URL OK behind your network). |
| `ALLOW_DJANGO_API_PROXY` | Optional | Set to `1` only if you intentionally expose the same-origin `/django-api/*` proxy outside development (see `src/app/django-api/`). |
| `DATABASE_URL` / `PRISMA_DB_PROVIDER` | If using Prisma path | Postgres (or SQLite never for prod). |
| `OPENAI_API_KEY` | Optional | **Next.js** `/dashboard/advisor` streaming route; without it the advisor uses rule-based fallback. |

## Contact form delivery (`src/app/api/contact/deliver.ts`)

Configure **at least one** channel or inquiries are accepted but not delivered:

| Variable | Purpose |
|----------|---------|
| `CONTACT_WEBHOOK_URL` | POST JSON payload to automation/CRM. |
| `RESEND_API_KEY` + `RESEND_FROM_EMAIL` + `CONTACT_EMAIL_TO` | Send via Resend HTTP API. |

## Django (`backend/.env` or process env)

| Variable | Required | Purpose |
|----------|----------|---------|
| `DJANGO_SECRET_KEY` | **Yes** | Django signing and sessions. |
| `OPENAI_API_KEY` | Optional | Backend AI (`/api/ai/…`); safe degradation when unset. |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | If billing | Customer portal and webhooks; see README billing section. |
| Postgres, Redis, Celery | **Yes** (typical prod) | Async exports/reports; SQLite + eager Celery is dev-only. |

**Load balancers / Kubernetes:** use **`GET /api/health/`** for liveness (process up) and **`GET /api/ready/`** for readiness (default database `SELECT 1`; returns **503** if the DB is down). No authentication.

## Marketing content hooks (optional)

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_CAREERS_ATS_URL` | If set, **Careers** shows a “View openings” link to your ATS or external jobs page; otherwise mailto-only. The **Resources** catalog stays a curated static list until you replace it with a CMS or external API. |

## Proxy migration (Next.js 16)

`middleware.ts` was renamed to **`src/proxy.ts`** with the same matcher and NextAuth `auth()` wrapper. To re-run the upstream codemod on other branches: `npx @next/codemod@canary middleware-to-proxy .`
