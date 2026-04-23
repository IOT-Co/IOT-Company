"""
Custom DRF exception handler.

Normalises all API error responses to a consistent shape:
    {"error": "<human-readable summary>", "detail": <original DRF detail>}

This makes client-side error handling predictable regardless of whether the
error comes from a validation failure, a permission check, or an unhandled
server exception.
"""
from __future__ import annotations

import logging

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler as drf_default_handler

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    response = drf_default_handler(exc, context)

    if response is None:
        # Unhandled exception — log and return a generic 500.
        logger.exception("Unhandled exception in view %s", context.get("view"))
        return Response(
            {"error": "An unexpected server error occurred.", "detail": str(exc)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    detail = response.data
    if isinstance(detail, dict) and "error" in detail:
        # Already normalised (e.g. our own views return {"error": "..."}); leave it.
        return response

    # Build a readable single-line summary from the DRF detail structure.
    if isinstance(detail, dict):
        first_msgs = []
        for val in detail.values():
            if isinstance(val, list):
                first_msgs.extend(str(v) for v in val[:2])
            else:
                first_msgs.append(str(val))
        summary = " ".join(first_msgs[:3]) or "Request failed."
    elif isinstance(detail, list):
        summary = " ".join(str(m) for m in detail[:3]) or "Request failed."
    else:
        summary = str(detail) or "Request failed."

    response.data = {"error": summary, "detail": detail}
    return response
