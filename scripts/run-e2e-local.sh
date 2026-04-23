#!/usr/bin/env bash
# Run E2E against local stack. Start the API first, e.g. from backend/:
#   USE_SQLITE=1 CHANNEL_LAYER_IN_MEMORY=1 CELERY_TASK_ALWAYS_EAGER=1 \
#   python manage.py runserver 127.0.0.1:8000
# Optional: Next.js on 3000 for frontend.reachable.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export FRONTEND_URL="${FRONTEND_URL:-http://127.0.0.1:3000}"
export BACKEND_URL="${BACKEND_URL:-http://127.0.0.1:8000}"
export TEST_USER_EMAIL="${TEST_USER_EMAIL:-engineer@testogauge.local}"
export TEST_USER_PASSWORD="${TEST_USER_PASSWORD:-demo12345}"
exec python3 tests/e2e/runner.py "$@"
