"""
Verify OpenAI is configured for Django (usage appears on OpenAI dashboard only after real API calls).

  python manage.py verify_openai
  OPENAI_LIVE_TEST=1 python manage.py verify_openai
  python manage.py verify_openai --live
"""
from __future__ import annotations

import os

from django.conf import settings
from django.core.management.base import BaseCommand

from apps.tg.services.openai_service import chat_text, reset_client_for_tests


def _mask_key(key: str) -> str:
    if not key:
        return "(empty)"
    if len(key) <= 12:
        return "***"
    return f"{key[:8]}…{key[-4:]}"


class Command(BaseCommand):
    help = (
        "Report whether OPENAI_API_KEY is visible to Django; optionally run one live completion "
        "(OPENAI_LIVE_TEST=1 or --live). OpenAI dashboard stays empty until the backend calls the API."
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--live",
            action="store_true",
            help="Perform one minimal chat.completions call (same as OPENAI_LIVE_TEST=1).",
        )

    def handle(self, *args, **options):
        key = (settings.OPENAI_API_KEY or "").strip()
        env_path = settings.BASE_DIR / ".env"
        self.stdout.write(f"Expected local env file (if used): {env_path}")
        if env_path.is_file():
            self.stdout.write(self.style.SUCCESS(f"  exists: {env_path}"))
        else:
            self.stdout.write(
                self.style.WARNING(
                    f"  missing — create it or export OPENAI_API_KEY in the shell that starts Django"
                )
            )

        if key:
            self.stdout.write(
                self.style.SUCCESS(
                    f"Django sees OPENAI_API_KEY: {_mask_key(key)} (model={settings.OPENAI_MODEL_DEFAULT!r})"
                )
            )
        else:
            self.stdout.write(
                self.style.ERROR(
                    "Django OPENAI_API_KEY is not set — no requests reach OpenAI; "
                    "root .env.local is NOT loaded here. Use backend/.env or export in the Django process."
                )
            )

        self.stdout.write(
            "\nBrowser check: DevTools → Network → filter django-api or :8000 → POST /api/ai/* "
            "→ 200 with a non-null model and no rule-based fallback note when the LLM ran.\n"
            "Server logs: look for logger lines from apps.tg.services.openai_service (e.g. openai ok …).\n"
        )

        self.stdout.write(
            "Manual HTTP check — obtain JWT (demo user after seed_demo), then call AI routes:\n"
            "  1) Login:\n"
            '     curl -sS -X POST "http://127.0.0.1:8000/api/auth/login/" \\\n'
            '       -H "Content-Type: application/json" \\\n'
            '       -d \'{"email":"owner@testogauge.local","password":"demo12345"}\'\n'
            "     Or: python manage.py obtain_jwt --email owner@testogauge.local --password demo12345\n"
            "     Extract access: pipe login JSON through jq -r '.access', or copy the access field.\n"
            "  2) Assistant (replace ACCESS_TOKEN and PROJECT_ID):\n"
            '     curl -sS -X POST "http://127.0.0.1:8000/api/ai/assistant/query/" \\\n'
            '       -H "Authorization: Bearer ACCESS_TOKEN" \\\n'
            '       -H "Content-Type: application/json" \\\n'
            '       -d \'{"question":"Say hello in one word.","project":PROJECT_ID}\'\n'
            "     Expect: answer text, model set, no note about rule-based fallback when OpenAI succeeded.\n"
            "  3) Reading analysis (same JWT; DEVICE_PK from your fleet):\n"
            '     curl -sS -X POST "http://127.0.0.1:8000/api/ai/analyze/" \\\n'
            '       -H "Authorization: Bearer ACCESS_TOKEN" \\\n'
            '       -H "Content-Type: application/json" \\\n'
            '       -d \'{"device_id":DEVICE_PK,"limit":20}\'\n'
            "     Expect: analysis text when OPENAI_API_KEY is set; error field when key missing or LLM failed.\n"
        )

        live = bool(options.get("live")) or os.environ.get("OPENAI_LIVE_TEST") == "1"
        if not live:
            self.stdout.write(
                self.style.WARNING(
                    "Live API call skipped. Set OPENAI_LIVE_TEST=1 or pass --live to run one completion "
                    "(check your OpenAI usage dashboard after)."
                )
            )
            return

        if not key:
            self.stderr.write(self.style.ERROR("Cannot run live test without OPENAI_API_KEY."))
            raise SystemExit(1)

        self.stdout.write("Calling OpenAI (one short completion)…")
        reset_client_for_tests()
        out = chat_text(
            "You are a connectivity test. Reply with exactly the single word OK.",
            "Ping.",
            feature="verify_openai",
            max_tokens=16,
        )
        if out.ok and out.text:
            self.stdout.write(
                self.style.SUCCESS(
                    f"Success: model={settings.OPENAI_MODEL_DEFAULT!r} reply={out.text!r} usage={out.usage}"
                )
            )
        else:
            self.stderr.write(
                self.style.ERROR(
                    f"Failed: kind={out.kind!r} error={out.error_message!r}"
                )
            )
            raise SystemExit(1)
