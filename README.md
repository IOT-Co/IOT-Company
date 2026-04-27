# Testogauge — IoT Monitoring Platform

A full-stack IoT monitoring platform for collecting, visualizing, and analyzing sensor telemetry. Devices push readings via HTTP or WebSocket; an AI layer (OpenAI GPT-4o) produces summaries, alert explanations, anomaly reports, and report drafts — all with pre-computed deterministic statistics to eliminate AI hallucinations.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Tech Stack](#tech-stack)
3. [AI Accuracy Pipeline](#ai-accuracy-pipeline)
4. [Data Flow](#data-flow)
5. [API Reference](#api-reference)
6. [Project Structure](#project-structure)
7. [Setup & Running Locally](#setup--running-locally)
8. [CI/CD Pipeline](#cicd-pipeline)
9. [Environment Variables](#environment-variables)

---

## Architecture Overview

```mermaid
graph TD
    subgraph Devices
        IoT[IoT Device / Logger]
    end

    subgraph Frontend["Frontend (Next.js 16)"]
        Auth[Auth Pages]
        Dashboard[Dashboard]
        AI_UI[AI Panels]
        WS_Client[WebSocket Client]
    end

    subgraph Backend["Backend (Django 5)"]
        REST[REST API]
        WS_Server[WebSocket / Channels]
        Ingest[Telemetry Ingest Pipeline]
        AlertEngine[Alert & Threshold Engine]
        AIPipeline[AI Accuracy Pipeline]
        Celery[Celery Workers]
    end

    subgraph Storage
        Postgres[(PostgreSQL)]
        Redis[(Redis / Cache)]
        Prisma[(SQLite via Prisma\nfor Next-Auth sessions)]
    end

    subgraph External
        OpenAI[OpenAI GPT-4o]
        Stripe[Stripe Billing]
        Sentry[Sentry]
    end

    IoT -->|POST /api/ingest/| REST
    IoT -->|WebSocket push| WS_Server
    REST --> Ingest
    Ingest --> Postgres
    Ingest --> AlertEngine
    Ingest -->|async| Celery
    Celery --> AIPipeline
    AIPipeline --> OpenAI
    AIPipeline --> Postgres
    WS_Server -->|broadcast| WS_Client
    Dashboard -->|fetch| REST
    AI_UI -->|POST /api/ai/*| REST
    REST --> Postgres
    REST --> Redis
    Auth -->|next-auth| Prisma
    REST -->|webhooks| Stripe
    Backend -->|errors| Sentry
```

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Frontend framework | Next.js | 16.2.1 |
| UI runtime | React | 19.2.4 |
| Styling | Tailwind CSS | v4 |
| Animations | Framer Motion | 12 |
| Charts | Recharts | 2 |
| 3D visuals | React Three Fiber | 9 |
| Auth (session) | NextAuth v5 beta | 5.0.0-beta.30 |
| Session DB | Prisma + SQLite | 6.19.2 |
| Backend framework | Django | 5.x |
| REST API | Django REST Framework | 3.x |
| Real-time | Django Channels + Redis | 4.x |
| Task queue | Celery | 5.x |
| Primary DB | PostgreSQL | 16 |
| Cache / broker | Redis | 7 |
| AI provider | OpenAI | ≥1.59 |
| Error tracking | Sentry SDK | ≥2.0 |
| CSV parsing | PapaParse | 5 |
| Drag & drop | dnd-kit | 6/10 |

---

## AI Accuracy Pipeline

The platform uses a four-layer pipeline to ensure AI output quality without relying on the LLM for arithmetic.

```mermaid
flowchart LR
    A[Raw Telemetry\nReadings] --> B[1. Pre-computation\ntelemetry_stats.py]
    B --> C{Stats Block\ninjected into prompt}
    C --> D[2. OpenAI Call\nchat_text / chat_json]
    D --> E[3. Semantic Validation\nai_output_validator.py]
    E -->|score ≥ threshold| G[Return Best Response]
    E -->|score < threshold| F[4. Self-Correction\nRepair prompt sent]
    F --> D
    F --> G
```

### Layer 1 — Deterministic Pre-computation (`telemetry_stats.py`)

Python computes all statistics before the prompt is sent. The LLM receives authoritative numbers, not raw data to calculate.

| Anomaly Type | Detection Rule |
|---|---|
| Z-score spike | `\|value - mean\| / std ≥ 3.0` |
| Step jump | value change `≥ 4× median_step` |
| Sustained drift | 3+ consecutive readings outside `mean ± 2σ` |

### Layer 2 — OpenAI Call (`openai_service.py`)

`chat_text` / `chat_json` wrap the OpenAI client with:
- Timeout enforcement (`OPENAI_TIMEOUT_SECONDS`)
- JSON repair loop (2 attempts with targeted fix prompt)
- Token usage aggregation across repair calls

### Layer 3 — Semantic Validation (`ai_output_validator.py`)

Each AI feature has a validator that checks:

| Feature | Checks |
|---|---|
| Structured analysis | Anomalies reference flagged z-scores; trend is a valid enum |
| Alert explanation | Four-part structure; measurement key referenced; no generic phrases |
| Monitoring summary | Contains structure keywords, numbers, alert mention |
| Report draft | All required sections present; minimum length |

### Layer 4 — Self-Correction

`chat_text_validated` / `chat_json_validated` wrap any service call:

```mermaid
sequenceDiagram
    participant S as Service
    participant V as Validator
    participant O as OpenAI
    S->>O: Primary prompt
    O-->>S: Response A
    S->>V: validate(Response A)
    V-->>S: score=0.4, issues=[...]
    S->>O: Correction prompt (targeted fix)
    O-->>S: Response B
    S->>V: validate(Response B)
    V-->>S: score=0.9
    S-->>S: Return max(A, B) by score
```

### Fine-tuning Support

```
manage.py finetune prepare   # export JSONL training pairs from AssistantQueryLog
manage.py finetune upload    # upload file to OpenAI Files API
manage.py finetune start     # create fine-tuning job
manage.py finetune status    # poll job status
manage.py finetune activate  # write model ID to OPENAI_FT_MODEL_* env
```

Feature-specific fine-tuned models are selected at call time:

```
OPENAI_FT_MODEL_ALERT_EXPLAIN → ai_alert_service
OPENAI_FT_MODEL_SUMMARY       → ai_summary_service
OPENAI_FT_MODEL_ANALYSIS      → ai_telemetry_structured
OPENAI_FT_MODEL_REPORT        → ai_report_service
```

---

## Data Flow

### Telemetry Ingest

```mermaid
sequenceDiagram
    participant D as Device
    participant API as Django REST
    participant P as Ingest Pipeline
    participant DB as PostgreSQL
    participant C as Celery
    participant WS as WebSocket

    D->>API: POST /api/ingest/ {device_serial, measurements, timestamp}
    API->>API: Authenticate (X-Device-Key header)
    API->>P: ingest_telemetry_reading()
    P->>DB: Save TelemetryReading
    P->>DB: Update Device.last_seen, last_measurements
    P->>P: Run threshold checks
    P->>DB: Create Alert (if threshold breached)
    P->>WS: broadcast_telemetry(project_id, payload)
    P->>C: analyze_telemetry_ai_task.delay() [async]
    API-->>D: 201 Created
```

### AI Summary Request

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Next.js
    participant BE as Django AI View
    participant Stats as telemetry_stats.py
    participant Val as ai_output_validator.py
    participant OAI as OpenAI

    U->>FE: Request summary
    FE->>BE: POST /api/ai/summaries/generate/
    BE->>Stats: Compute mean/std/anomalies for period
    Stats-->>BE: PrecomputedStats block (authoritative text)
    BE->>OAI: Prompt with stats injected
    OAI-->>BE: Summary text
    BE->>Val: validate_monitoring_summary(text, stats)
    Val-->>BE: score=0.85 OK
    BE->>DB: AssistantQueryLog.create()
    BE-->>FE: {summary, model, error: null}
    FE-->>U: Rendered summary card
```

---

## API Reference

### Authentication

| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/signup/` | Create account |
| POST | `/api/auth/login/` | JWT login (access + refresh) |
| POST | `/api/auth/refresh/` | Refresh access token |
| GET | `/api/auth/me/` | Current user profile |
| POST | `/api/auth/change-password/` | Change password |
| POST | `/api/auth/invite/` | Invite team member |
| POST | `/api/auth/accept-invite/` | Accept invitation |
| POST | `/api/auth/password-reset/request/` | Request reset link |
| POST | `/api/auth/password-reset/confirm/` | Confirm reset with token |

### Telemetry Ingest

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/ingest/` | X-Device-Key | Universal ingest (flat or nested body) |
| POST | `/api/iot/ingest/` | X-Device-Key | Legacy IoT ingest |
| POST | `/api/iot/ingest/{vendor}/` | X-Device-Key | Vendor-specific ingest adapter |
| GET | `/api/iot/commands/poll/` | X-Device-Key | Poll pending commands |
| POST | `/api/iot/commands/result/` | X-Device-Key | Report command result |

### Core Resources

| Method | Path | Description |
|---|---|---|
| GET/POST | `/api/projects/` | List / create projects |
| GET/PATCH/DELETE | `/api/projects/{id}/` | Project detail |
| GET/POST | `/api/devices/` | List / create devices |
| GET | `/api/devices/{id}/latest/` | Latest reading for device |
| GET/POST | `/api/alerts/` | List / create alerts |
| PATCH | `/api/alerts/{id}/` | Acknowledge / resolve alert |
| GET/POST | `/api/assets/` | List / create assets |
| GET/POST | `/api/thresholds/` | List / create threshold rules |
| GET | `/api/readings/export/` | Export readings as CSV |
| GET | `/api/readings/aggregate/` | Aggregate readings by time bucket |

### AI Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/api/ai/assistant/query/` | Natural language Q&A over project data |
| POST | `/api/ai/summaries/generate/` | Generate monitoring period summary |
| POST | `/api/ai/alerts/{id}/explain/` | Explain why an alert was triggered |
| POST | `/api/ai/reports/draft/` | Generate structured report draft |
| POST | `/api/ai/analyze/` | Narrative anomaly analysis for a device |
| POST | `/api/ai/analyze-structured/` | Structured JSON analysis (stats + anomalies) |

### Health

| Method | Path | Description |
|---|---|---|
| GET | `/api/health/` | Liveness probe (always 200) |
| GET | `/api/ready/` | Readiness probe (checks DB + cache) |

---

## Project Structure

```
.
├── backend/
│   ├── apps/tg/
│   │   ├── models.py              # All Django models
│   │   ├── views.py               # Core REST views
│   │   ├── views_ai.py            # AI endpoint views
│   │   ├── views_health.py        # Health probes
│   │   ├── serializers.py
│   │   ├── serializers_ai.py
│   │   ├── tasks.py               # Celery tasks (export, report, AI)
│   │   ├── consumers.py           # WebSocket consumers
│   │   ├── services/
│   │   │   ├── openai_service.py          # chat_text / chat_json / validated variants
│   │   │   ├── telemetry_stats.py         # Deterministic pre-computation layer
│   │   │   ├── ai_output_validator.py     # Semantic validation + scoring
│   │   │   ├── ai_alert_service.py        # Alert explanation
│   │   │   ├── ai_assistant_service.py    # Q&A assistant
│   │   │   ├── ai_summary_service.py      # Monitoring summaries
│   │   │   ├── ai_report_service.py       # Report drafts
│   │   │   ├── ai_readings_analyze.py     # Narrative anomaly analysis
│   │   │   ├── ai_telemetry_structured.py # Structured JSON analysis
│   │   │   ├── finetune_service.py        # Fine-tune dataset + job management
│   │   │   ├── telemetry_ingest_pipeline.py
│   │   │   ├── threshold_engine.py
│   │   │   ├── anomaly_detection.py
│   │   │   └── device_health.py
│   │   └── tests/                 # 280+ Django unit tests
│   └── config/
│       └── settings.py
├── src/
│   ├── app/
│   │   ├── (auth)/                # Sign-in, sign-up, invite, reset
│   │   ├── (marketing)/           # Landing, pricing, solutions, technology
│   │   ├── dashboard/             # All dashboard pages
│   │   │   ├── advisor/           # AI advisor chat panel
│   │   │   ├── alerts/
│   │   │   ├── devices/
│   │   │   ├── reports/
│   │   │   └── data/csv-analysis/ # CSV upload + AI analysis
│   │   └── api/                   # Next.js API routes
│   ├── components/
│   │   ├── dashboard/ai/          # DeviceReadingsAiPanel, AiAssistantDock
│   │   └── dashboard/             # Charts, tables, cards, live socket
│   └── lib/advisor/               # Rule engine + analytics for advisor
├── prisma/
│   └── schema.prisma              # NextAuth session tables
├── tests/e2e/                     # Playwright E2E specs
└── .github/workflows/ci.yml       # CI pipeline (6 jobs)
```

---

## Setup & Running Locally

### Prerequisites

- Python 3.12+
- Node.js 22+
- PostgreSQL 16 (or use `USE_SQLITE=1` for development)
- Redis 7

### Backend

```bash
cd backend
pip install -r requirements.txt

# SQLite dev mode (no Postgres required)
export USE_SQLITE=1
export DJANGO_SECRET_KEY=dev-secret
export DJANGO_DEBUG=1
export DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

python manage.py migrate
python manage.py seed_demo          # seed demo user + project
python manage.py seed_pier_demo     # seed second demo workspace
python manage.py runserver
```

### Frontend

```bash
npm ci
npx prisma db push     # create NextAuth session tables

# create .env.local
DATABASE_URL=file:./prisma/dev.db
AUTH_SECRET=dev-auth-secret-32chars-minimum
NEXT_PUBLIC_DJANGO_API_URL=http://127.0.0.1:8000
NEXTAUTH_URL=http://localhost:3000

npm run dev
```

### Running Tests

```bash
# Backend (all 280+ tests)
cd backend
python manage.py test apps.tg.tests --verbosity=2

# Frontend unit tests (Vitest)
npm test

# Frontend type check + lint
npm run typecheck
npm run lint

# Playwright E2E (Prisma-only, no Django required)
npx playwright test tests/e2e/signup-flow.spec.ts tests/e2e/marketing-and-guards.spec.ts
```

---

## CI/CD Pipeline

Six jobs run in parallel or with explicit dependencies:

```mermaid
graph LR
    FU[frontend-unit\nVitest]
    FQ[frontend-quality\nlint + tsc + build]
    BU[backend-unit\nDjango tests]
    BL[backend-lint\nruff]
    PP[playwright-prisma\nPrisma-only E2E]
    PD[playwright-django\nFull-stack E2E\nmain branch only]

    FU --> PP
    FQ --> PP
    FU --> PD
    FQ --> PD
    BU --> PD
    BL --> PD
```

| Job | Timeout | Triggers |
|---|---|---|
| `frontend-unit` | 15 min | all branches |
| `frontend-quality` | 20 min | all branches |
| `backend-unit` | 20 min | all branches |
| `backend-lint` | 5 min | all branches |
| `playwright-prisma` | 20 min | all branches (after frontend jobs) |
| `playwright-django` | 30 min | `main` / PRs targeting `main` only |

The full-stack E2E job spins up PostgreSQL 16 and Redis 7 as service containers, runs Django migrations, seeds demo data, starts the Django dev server, and runs Playwright against the complete stack.

---

## Environment Variables

### Backend (Django)

| Variable | Default | Description |
|---|---|---|
| `DJANGO_SECRET_KEY` | — | Required. Django secret key |
| `DJANGO_DEBUG` | `0` | Enable debug mode |
| `DJANGO_ALLOWED_HOSTS` | `localhost` | Comma-separated allowed hosts |
| `USE_SQLITE` | `0` | Use SQLite instead of PostgreSQL |
| `POSTGRES_HOST` | `localhost` | PostgreSQL host |
| `POSTGRES_DB` | `testogauge` | Database name |
| `POSTGRES_USER` | `testogauge` | Database user |
| `POSTGRES_PASSWORD` | — | Database password |
| `REDIS_HOST` | `localhost` | Redis host |
| `REDIS_PORT` | `6379` | Redis port |
| `OPENAI_API_KEY` | — | OpenAI API key (AI features disabled if blank) |
| `OPENAI_MODEL_DEFAULT` | `gpt-4o-mini` | Default model for AI features |
| `OPENAI_MODEL_PREMIUM` | `gpt-4o` | Premium model for report drafts |
| `OPENAI_TIMEOUT_SECONDS` | `60` | OpenAI call timeout |
| `OPENAI_FT_MODEL_ALERT_EXPLAIN` | — | Fine-tuned model for alert explanations |
| `OPENAI_FT_MODEL_SUMMARY` | — | Fine-tuned model for summaries |
| `OPENAI_FT_MODEL_ANALYSIS` | — | Fine-tuned model for telemetry analysis |
| `OPENAI_FT_MODEL_REPORT` | — | Fine-tuned model for report drafts |
| `STRIPE_SECRET_KEY` | — | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | — | Stripe webhook signing secret |
| `SENTRY_DSN` | — | Sentry DSN (disabled if blank) |
| `CORS_ALLOWED_ORIGINS` | — | Comma-separated allowed CORS origins |
| `IOT_INGEST_RATE_LIMIT_PER_MINUTE` | `60` | Ingest rate limit per device per minute |
| `AUTH_RATE_LIMIT_PER_MINUTE` | `10` | Auth endpoint rate limit |
| `FEATURE_AI_ASSISTANT` | `1` | Enable/disable AI assistant |
| `FEATURE_AI_SUMMARIES` | `1` | Enable/disable AI summaries |
| `FEATURE_AI_ALERT_EXPLAIN` | `1` | Enable/disable alert explanations |
| `FEATURE_AI_REPORT_DRAFT` | `1` | Enable/disable AI report drafts |
| `FEATURE_AI_ANALYZE` | `1` | Enable/disable telemetry analysis |

### Frontend (Next.js)

| Variable | Description |
|---|---|
| `DATABASE_URL` | Prisma SQLite path for NextAuth sessions |
| `AUTH_SECRET` | NextAuth secret (32+ chars) |
| `NEXTAUTH_URL` | Canonical frontend URL |
| `NEXT_PUBLIC_DJANGO_API_URL` | Django API base URL (exposed to browser) |
| `DJANGO_API_URL` | Django API base URL (server-side only) |
