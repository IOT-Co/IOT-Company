"""Billing snapshot for /api/billing/plan/ and Stripe webhook-driven company billing_meta."""

from __future__ import annotations

import logging
from datetime import datetime, timezone
from typing import Any

from django.conf import settings

logger = logging.getLogger(__name__)


def _billing_limits() -> dict[str, int]:
    return {
        "projects": int(getattr(settings, "BILLING_MAX_PROJECTS", 10_000)),
        "devices": int(getattr(settings, "BILLING_MAX_DEVICES", 100_000)),
        "seats": int(getattr(settings, "BILLING_MAX_SEATS", 500)),
    }


def build_billing_plan_response(user) -> dict[str, Any]:
    """Owner-facing billing payload with real usage counts and optional Stripe-backed fields."""
    from apps.tg.models import Alert, Device

    company = user.company
    if not company:
        return {
            "plan": getattr(settings, "BILLING_PLAN_SLUG", "none"),
            "plan_display_name": "No organization",
            "message": "Your account is not linked to a company.",
            "usage": None,
            "subscription": None,
            "invoices": [],
            "open_alerts_count": 0,
            "source": "api",
        }

    proj_used = company.projects.count()
    dev_used = Device.objects.filter(project__company=company).count()
    seat_used = company.users.count()
    limits = _billing_limits()
    open_alerts = Alert.objects.filter(company=company).exclude(status="resolved").count()

    meta = company.billing_meta if isinstance(company.billing_meta, dict) else {}
    invoices = meta.get("invoices")
    if not isinstance(invoices, list):
        invoices = []

    plan_slug = meta.get("plan_slug") or getattr(settings, "BILLING_PLAN_SLUG", "enterprise")
    plan_display = meta.get("plan_display_name") or getattr(
        settings, "BILLING_PLAN_DISPLAY_NAME", "Enterprise"
    )

    subscription = {
        "monthly_label": meta.get("monthly_label")
        or getattr(settings, "BILLING_MONTHLY_LABEL", "Contact sales"),
        "setup_label": meta.get("setup_label") or getattr(settings, "BILLING_SETUP_LABEL", "—"),
        "next_invoice_label": meta.get("next_invoice_label")
        or getattr(settings, "BILLING_NEXT_INVOICE_LABEL", "—"),
        "renewal_note": meta.get("renewal_note") or "",
        "status": meta.get("subscription_status") or "Active",
    }

    message = None
    if company.is_demo and not meta.get("stripe_customer_id"):
        message = (
            "Demo workspace: usage counts are live. Subscription and invoices update when "
            "Stripe webhooks are configured or billing_meta is set in Django admin."
        )

    return {
        "plan": plan_slug,
        "plan_display_name": plan_display,
        "message": message,
        "usage": {
            "projects": {"used": proj_used, "limit": limits["projects"]},
            "devices": {"used": dev_used, "limit": limits["devices"]},
            "seats": {"used": seat_used, "limit": limits["seats"]},
        },
        "subscription": subscription,
        "invoices": invoices[:25],
        "open_alerts_count": open_alerts,
        "is_demo_company": company.is_demo,
        "source": "api",
    }


def _resolve_company_for_stripe_object(obj: dict[str, Any]):
    from apps.tg.models import Company

    meta = obj.get("metadata") or {}
    cid = meta.get("company_id")
    if cid is not None:
        try:
            return Company.objects.filter(pk=int(cid)).first()
        except (TypeError, ValueError):
            pass
    customer_id = obj.get("customer")
    if isinstance(customer_id, str) and customer_id:
        return Company.objects.filter(billing_meta__stripe_customer_id=customer_id).first()
    return None


def _save_billing_meta(company, updates: dict[str, Any]) -> None:
    base = company.billing_meta if isinstance(company.billing_meta, dict) else {}
    merged = {**base, **{k: v for k, v in updates.items() if v is not None}}
    company.billing_meta = merged
    company.save(update_fields=["billing_meta"])


def _append_invoice(meta: dict[str, Any], row: dict[str, Any]) -> list[dict[str, Any]]:
    invoices = meta.get("invoices")
    if not isinstance(invoices, list):
        invoices = []
    key = row.get("id")
    next_list = [x for x in invoices if isinstance(x, dict) and x.get("id") != key]
    next_list.insert(0, row)
    return next_list[:25]


def apply_stripe_event(event: dict[str, Any]) -> None:
    """Mutate Company.billing_meta from a verified Stripe event dict."""
    from apps.tg.models import Company

    et = event.get("type")
    obj = (event.get("data") or {}).get("object") or {}
    if not et:
        return

    if et.startswith("customer.subscription."):
        company = _resolve_company_for_stripe_object(obj)
        if not company:
            logger.warning("Stripe subscription event %s: company not resolved", et)
            return
        customer_id = obj.get("customer")
        cpe = obj.get("current_period_end")
        renewal = ""
        if cpe and isinstance(cpe, (int, float)):
            renewal = (
                f"Current period ends "
                f"{datetime.fromtimestamp(float(cpe), tz=timezone.utc).date().isoformat()}"
            )
        status_map = {
            "active": "Active",
            "trialing": "Trialing",
            "past_due": "Past due",
            "canceled": "Canceled",
            "unpaid": "Unpaid",
            "incomplete": "Incomplete",
            "incomplete_expired": "Expired",
            "paused": "Paused",
        }
        raw_status = (obj.get("status") or "").strip()
        _save_billing_meta(
            company,
            {
                "stripe_customer_id": customer_id,
                "stripe_subscription_id": obj.get("id"),
                "subscription_status": status_map.get(raw_status, raw_status or "Active"),
                "renewal_note": renewal or None,
                "plan_slug": (obj.get("metadata") or {}).get("plan_slug"),
                "plan_display_name": (obj.get("metadata") or {}).get("plan_display_name"),
            },
        )
        return

    if et in ("invoice.paid", "invoice.finalized", "invoice.payment_succeeded"):
        customer_id = obj.get("customer")
        company = _resolve_company_for_stripe_object(obj)
        if not company and isinstance(customer_id, str):
            company = Company.objects.filter(
                billing_meta__stripe_customer_id=customer_id
            ).first()
        if not company:
            logger.warning("Stripe invoice event %s: company not resolved", et)
            return
        created = obj.get("created")
        date_label = "—"
        if created and isinstance(created, (int, float)):
            date_label = datetime.fromtimestamp(
                float(created), tz=timezone.utc
            ).strftime("%Y-%m-%d")
        amount_cents = obj.get("amount_paid")
        if amount_cents is None:
            amount_cents = obj.get("amount_due")
        amount_label = "—"
        if isinstance(amount_cents, int) and amount_cents >= 0:
            amount_label = f"${amount_cents / 100:.2f}"
        inv_id = obj.get("number") or obj.get("id")
        row = {
            "id": str(inv_id) if inv_id is not None else "—",
            "date": date_label,
            "amount": amount_label,
            "status": (obj.get("status") or "open").replace("_", " ").title(),
        }
        meta = company.billing_meta if isinstance(company.billing_meta, dict) else {}
        invoices = _append_invoice(meta, row)
        _save_billing_meta(
            company,
            {
                "stripe_customer_id": customer_id,
                "invoices": invoices,
            },
        )
