"""
Liveness and readiness HTTP endpoints for orchestrators (e.g. Kubernetes).

No authentication — keep responses minimal and fast. Do not expose secrets.
"""

from __future__ import annotations

import logging

from django.db import connection
from django.http import JsonResponse

logger = logging.getLogger(__name__)


def health_liveness(request):
    """
    Process is up. Does not check database (use ready for that).
    GET /api/health/
    """
    return JsonResponse({"status": "ok"})


def health_readiness(request):
    """
    Database connectivity check. Returns 503 if the default DB is unreachable.
    GET /api/ready/
    """
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
    except Exception:
        logger.exception("readiness check: database ping failed")
        return JsonResponse(
            {"status": "unready", "checks": {"database": "error"}},
            status=503,
        )
    return JsonResponse({"status": "ready", "checks": {"database": "ok"}})
