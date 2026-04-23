#!/usr/bin/env bash
# Print a production-oriented env checklist (reads current shell env only).
# Does not load .env files. Exit 0 always unless --strict is set and required vars are missing.

set -euo pipefail

strict=0
if [[ "${1:-}" == "--strict" ]]; then
  strict=1
fi

warn() { printf 'WARN: %s\n' "$*" >&2; }
ok() { printf 'OK:   %s\n' "$*"; }

fail=0

require_next() {
  local name="$1"
  local val="${!name:-}"
  if [[ -z "${val// }" ]]; then
    warn "Next.js ${name} is unset or empty (required for production auth / sessions)."
    fail=1
  else
    ok "Next.js ${name} is set."
  fi
}

require_next "AUTH_SECRET"

if [[ -n "${NEXT_PUBLIC_DJANGO_API_URL:-}" ]] || [[ -n "${DJANGO_API_URL:-}" ]]; then
  ok "Django base URL variable(s) present (NEXT_PUBLIC_DJANGO_API_URL and/or DJANGO_API_URL)."
  if [[ -z "${NEXT_PUBLIC_DJANGO_API_URL:-}" ]]; then
    warn "Browser API calls need NEXT_PUBLIC_DJANGO_API_URL in production (unless you only use Prisma-only demo mode)."
  fi
else
  ok "Django URLs unset — Prisma-only / marketing-only mode (expected if intentional)."
fi

if [[ -n "${CONTACT_WEBHOOK_URL:-}" ]]; then
  ok "CONTACT_WEBHOOK_URL set (contact delivery)."
elif [[ -n "${RESEND_API_KEY:-}" && -n "${RESEND_FROM_EMAIL:-}" && -n "${CONTACT_EMAIL_TO:-}" ]]; then
  ok "Resend contact delivery variables set."
else
  warn "Contact delivery not configured (set CONTACT_WEBHOOK_URL or RESEND_* + CONTACT_EMAIL_TO)."
fi

if [[ -n "${OPENAI_API_KEY:-}" ]]; then
  ok "OPENAI_API_KEY set (Next.js advisor can use LLM)."
else
  warn "OPENAI_API_KEY unset — dashboard advisor uses rule-based fallback."
fi

echo ""
echo "Django backend (must be set in the Django process / backend/.env, not verified here):"
echo "  - OPENAI_API_KEY for /api/ai/*"
echo "  - STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET for billing"
echo ""

if [[ "$strict" -eq 1 && "$fail" -ne 0 ]]; then
  exit 1
fi

exit 0
