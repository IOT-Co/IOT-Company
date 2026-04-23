# Running TESTOGAUGE on a VPS (DigitalOcean, Hetzner, etc.)

## Stack

- **Django ASGI**: run **Daphne** or **Uvicorn** workers behind **nginx** or **Caddy** (TLS termination, HTTP/1.1 and WebSocket upgrade).
- **PostgreSQL**: single primary; enable backups and connection pooling (**pgBouncer**) if many workers.
- **Redis**: required for **Django Channels** (`CHANNEL_LAYERS`) and Celery broker/backend.
- **Celery workers**: separate processes from the ASGI server; scale worker count independently.

## WebSockets

- Configure the reverse proxy to pass `Upgrade` and `Connection` headers for paths under `/ws/`.
- Sticky sessions are **not** required for Channels when all nodes share the same **Redis** channel layer; use one Redis (or Redis Cluster) reachable from every ASGI process.

## Horizontal scaling

- Run **multiple Daphne/Uvicorn processes** (or containers) with the same `DJANGO_SECRET_KEY`, database URL, and Redis URL.
- Set `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS` to your public app origins.

## Telemetry volume (1000+ devices)

- **Ingest**: `TelemetryReading` is indexed on `(device, -timestamp)` (see `apps/tg/models.py`). Monitor table size; plan archival or partitioning for multi-year high-frequency data.
- **Rate limits**: ingest rate guard is per-device/IP (`apps/tg/views.py`); tune env if needed.
- **Celery**: AI tasks (`analyze_telemetry_ai_task`) should stay async so ingest responses stay fast.

## Environment checklist

- `DJANGO_DEBUG=0` in production.
- Strong `DJANGO_SECRET_KEY`.
- `DATABASE_URL` / Postgres credentials via secrets.
- `REDIS_HOST` / `REDIS_PORT` for Channels + Celery.
- `OPENAI_API_KEY` only on backend workers that call AI (never in Next.js public env).
