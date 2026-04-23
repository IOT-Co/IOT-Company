#!/usr/bin/env bash
# Local stack: Next.js (3000) + Django API (8000, SQLite, no Redis).
# Dashboard uses same-origin /django-api → Django; sign in with demo users from README.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cleanup() {
  if [[ -n "${DJANGO_PID:-}" ]] && kill -0 "$DJANGO_PID" 2>/dev/null; then
    kill "$DJANGO_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

cd "$ROOT/backend"
# shellcheck source=/dev/null
source .venv/bin/activate
export USE_SQLITE=1
export CHANNEL_LAYER_IN_MEMORY=1
export CELERY_TASK_ALWAYS_EAGER=1
export CORS_ALLOWED_ORIGINS="http://localhost:3000,http://127.0.0.1:3000"
python manage.py runserver 127.0.0.1:8000 &
DJANGO_PID=$!

cd "$ROOT"
exec npm run dev
