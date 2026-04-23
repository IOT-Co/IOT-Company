"""Lightweight non-API routes (root URL, etc.)."""

from django.http import JsonResponse


def root(request):
    """Avoid 404 on GET / — this project serves the SPA from Next.js, not Django."""
    return JsonResponse(
        {
            "service": "TESTOGAUGE Django API",
            "api": "/api/",
            "admin": "/admin/",
            "note": "Dashboard and marketing site are served by Next.js; use /api/ for REST.",
        }
    )
