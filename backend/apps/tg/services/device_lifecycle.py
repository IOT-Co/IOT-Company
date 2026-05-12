"""
Central device provisioning lifecycle shared by DRF and Django admin.

Workflow: register device (optional null API key) → issue credentials → optionally
acknowledge → awaiting_first_data → first telemetry sets active (see telemetry_ingest_pipeline).
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from django.utils import timezone

from apps.tg.services.provisioning import log_provisioning_action

if TYPE_CHECKING:
    from apps.tg.models import Device, User


def issue_device_credentials(device: "Device", user: "User | None") -> str:
    """Generate API key, set onboarding to credentials_issued, log. Returns plaintext key once."""
    from apps.tg.models import Device as DeviceModel

    raw = DeviceModel.generate_api_key()
    device.set_api_key(raw)
    device.onboarding_state = "credentials_issued"
    device.save(update_fields=["api_key_hash", "onboarding_state", "updated_at"])
    log_provisioning_action(device, "key_generated", user, {})
    return raw


def rotate_device_credentials(device: "Device", user: "User | None") -> str:
    """Replace API key; does not change onboarding_state. Returns plaintext key once."""
    from apps.tg.models import Device as DeviceModel

    raw = DeviceModel.generate_api_key()
    device.set_api_key(raw)
    device.save(update_fields=["api_key_hash", "updated_at"])
    log_provisioning_action(device, "key_rotated", user, {})
    return raw


def acknowledge_device_credentials(device: "Device", user: "User | None"):
    """Move credentials_issued → awaiting_first_data."""
    from django.core.exceptions import ValidationError

    if device.onboarding_state != "credentials_issued":
        raise ValidationError(
            "Credentials can only be acknowledged in credentials_issued state."
        )
    device.onboarding_state = "awaiting_first_data"
    device.save(update_fields=["onboarding_state", "updated_at"])
    log_provisioning_action(device, "credentials_acknowledged", user, {})
    return device


def generate_enrollment_token(device: "Device") -> str:
    """Create a one-time 24-hour enrollment token for firmware first-boot key exchange."""
    import secrets
    from datetime import timedelta
    from apps.tg.models import DeviceEnrollmentToken

    raw = secrets.token_urlsafe(16)
    DeviceEnrollmentToken.objects.create(
        device=device,
        token=raw,
        expires_at=timezone.now() + timedelta(hours=24),
    )
    return raw


def retire_device(device: "Device", user: "User | None"):
    device.onboarding_state = "retired"
    device.status = "offline"
    if device.retired_at is None:
        device.retired_at = timezone.now()
    device.save(
        update_fields=["onboarding_state", "status", "retired_at", "updated_at"]
    )
    log_provisioning_action(device, "retired", user, {})
    return device
