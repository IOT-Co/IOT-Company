"""
Opt-in live OpenAI call — not run in normal CI.

  OPENAI_LIVE_TEST=1 OPENAI_API_KEY=sk-... USE_SQLITE=1 python manage.py test apps.tg.tests.test_openai_live
"""
from __future__ import annotations

import os
import unittest

from django.test import SimpleTestCase

from apps.tg.services.openai_service import chat_text, reset_client_for_tests


@unittest.skipUnless(
    os.environ.get("OPENAI_LIVE_TEST") == "1"
    and (os.environ.get("OPENAI_API_KEY") or "").strip(),
    "Set OPENAI_LIVE_TEST=1 and OPENAI_API_KEY to run live OpenAI test",
)
class OpenAiLiveWireTests(SimpleTestCase):
    databases = []

    def test_chat_text_live_roundtrip(self):
        reset_client_for_tests()
        out = chat_text(
            "Reply with exactly the single word OK.",
            "Connectivity test.",
            feature="live_test",
            max_tokens=16,
        )
        self.assertTrue(out.ok, msg=out.error_message or out.kind)
        self.assertIsNotNone(out.text)
        self.assertGreater(len(out.text.strip()), 0)
