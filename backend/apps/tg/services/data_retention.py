"""
Data retention enforcement service.
Deletes TelemetryReading rows exceeding the configured TTL per company/device-type.
"""
from __future__ import annotations

import logging
from datetime import timedelta

from django.utils import timezone

logger = logging.getLogger(__name__)


def enforce_retention_for_company(company_id: int) -> dict:
    """
    Delete TelemetryReading rows older than the configured retention_days for the given company.

    Device-type-specific policies take precedence over the company-wide (device_type=None) policy.

    Returns:
        {"deleted": int, "policies_applied": int}
    """
    from apps.tg.models import DataRetentionPolicy, TelemetryReading

    policies = list(
        DataRetentionPolicy.objects.filter(company_id=company_id, is_active=True)
        .select_related("device_type")
        .order_by("device_type_id")  # None last via DB nulls-last
    )

    if not policies:
        return {"deleted": 0, "policies_applied": 0}

    # Separate company-wide (device_type=None) from per-type policies
    company_wide = next((p for p in policies if p.device_type_id is None), None)
    per_type = {p.device_type_id: p for p in policies if p.device_type_id is not None}

    deleted_total = 0

    if per_type:
        for dt_id, policy in per_type.items():
            cutoff = timezone.now() - timedelta(days=policy.retention_days)
            count, _ = TelemetryReading.objects.filter(
                device__project__company_id=company_id,
                device__device_type_id=dt_id,
                created_at__lt=cutoff,
            ).delete()
            deleted_total += count
            logger.info(
                "data_retention company=%s device_type=%s days=%s deleted=%s",
                company_id, dt_id, policy.retention_days, count,
            )

    if company_wide:
        # Apply company-wide policy only to device types NOT covered by a per-type policy
        cutoff = timezone.now() - timedelta(days=company_wide.retention_days)
        excluded_dt_ids = list(per_type.keys())
        qs = TelemetryReading.objects.filter(
            device__project__company_id=company_id,
            created_at__lt=cutoff,
        )
        if excluded_dt_ids:
            qs = qs.exclude(device__device_type_id__in=excluded_dt_ids)
        count, _ = qs.delete()
        deleted_total += count
        logger.info(
            "data_retention company=%s company_wide days=%s deleted=%s",
            company_id, company_wide.retention_days, count,
        )

    return {"deleted": deleted_total, "policies_applied": len(policies)}
