"""
Integration tests for the multi-layer AI accuracy pipeline.

Tests the chat_text_validated / chat_json_validated self-correction flow
by mocking OpenAI responses at the ChatOutcome level — no network calls.
"""
from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any
from unittest.mock import MagicMock, patch, call

import pytest
import django
import os

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from apps.tg.services.ai_output_validator import (
    ValidationResult,
    validate_alert_explanation,
    validate_monitoring_summary,
    validate_report_draft,
    validate_structured_analysis,
)
from apps.tg.services.openai_service import ChatOutcome, chat_json_validated, chat_text_validated


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _ok_text(text: str = "Good output with 42 readings overall status alert recommend.") -> ChatOutcome:
    o = ChatOutcome.__new__(ChatOutcome)
    o.ok = True
    o.text = text
    o.data = None
    o.error_message = None
    return o


def _ok_json(data: dict) -> ChatOutcome:
    o = ChatOutcome.__new__(ChatOutcome)
    o.ok = True
    o.text = json.dumps(data)
    o.data = data
    o.error_message = None
    return o


def _fail_outcome(msg: str = "API error") -> ChatOutcome:
    o = ChatOutcome.__new__(ChatOutcome)
    o.ok = False
    o.text = None
    o.data = None
    o.error_message = msg
    return o


def _noop_validator(text, **kwargs):
    return ValidationResult(ok=True, score=1.0)


def _always_fail_validator(text, **kwargs):
    return ValidationResult(
        ok=False, score=0.5,
        issues=["always fails"],
        correction_prompt="Please fix this.",
    )


def _good_then_fail(calls=[]):
    """Validator that passes on second call but fails on first."""
    state = {"count": 0}
    def _v(text, **kwargs):
        state["count"] += 1
        if state["count"] == 1:
            return ValidationResult(ok=False, score=0.4, issues=["first call bad"], correction_prompt="Fix it.")
        return ValidationResult(ok=True, score=1.0)
    return _v


# ---------------------------------------------------------------------------
# chat_text_validated — self-correction flow
# ---------------------------------------------------------------------------

class TestChatTextValidatedPipeline:
    """Tests for the text-based self-correction pipeline."""

    BASE_KWARGS = dict(
        model="gpt-4o-mini",
        temperature=0.2,
        feature="test",
        user_id=None,
        project_id=None,
    )

    def _call(self, mock_chat, validator=None, validator_kwargs=None):
        return chat_text_validated(
            "system", "user",
            validator=validator,
            validator_kwargs=validator_kwargs or {},
            **self.BASE_KWARGS,
        )

    def test_passes_immediately_with_no_validator(self):
        good = _ok_text("some text")
        with patch("apps.tg.services.openai_service.chat_text", return_value=good) as m:
            out = self._call(m)
        assert out.ok
        assert out.text == "some text"

    def test_passes_when_validation_succeeds(self):
        good = _ok_text("text with numbers 42 overall status alert recommend.")
        with patch("apps.tg.services.openai_service.chat_text", return_value=good):
            out = chat_text_validated(
                "sys", "usr",
                validator=_noop_validator,
                **self.BASE_KWARGS,
            )
        assert out.ok

    def test_correction_round_fires_when_first_response_fails_validation(self):
        bad = _ok_text("too short")
        good = _ok_text("This is a much better response with 42 alerts overall status recommend equipment.")
        calls = []
        def mock_chat_text(system, user, **kwargs):
            calls.append(user)
            return bad if len(calls) == 1 else good

        with patch("apps.tg.services.openai_service.chat_text", side_effect=mock_chat_text):
            out = chat_text_validated(
                "sys", "usr",
                validator=_always_fail_validator,
                **self.BASE_KWARGS,
            )
        # Should have called chat_text twice (original + correction)
        assert len(calls) == 2
        # Second call should include the correction prompt
        assert "fix" in calls[1].lower() or "issue" in calls[1].lower() or "Please fix" in calls[1]

    def test_returns_better_scoring_response_on_correction(self):
        """Pipeline keeps whichever of original/corrected has higher score."""
        validator_state = {"count": 0}
        def counting_validator(text, **kwargs):
            validator_state["count"] += 1
            if validator_state["count"] == 1:
                return ValidationResult(ok=False, score=0.4, issues=["bad"], correction_prompt="Fix.")
            return ValidationResult(ok=True, score=1.0)

        bad = _ok_text("short")
        good = _ok_text("much better corrected response with 42 overall status alert recommend.")
        call_count = [0]
        def mock_chat(system, user, **kwargs):
            call_count[0] += 1
            return bad if call_count[0] == 1 else good

        with patch("apps.tg.services.openai_service.chat_text", side_effect=mock_chat):
            out = chat_text_validated(
                "sys", "usr",
                validator=counting_validator,
                **self.BASE_KWARGS,
            )
        assert out.ok
        assert out.text == good.text

    def test_returns_original_if_api_fails_on_first_call(self):
        fail = _fail_outcome("Rate limit")
        with patch("apps.tg.services.openai_service.chat_text", return_value=fail):
            out = chat_text_validated("sys", "usr", **self.BASE_KWARGS)
        assert not out.ok
        assert "Rate limit" in out.error_message

    def test_correction_not_attempted_when_first_call_is_api_error(self):
        """API failures (not validation failures) do not trigger correction round."""
        fail = _fail_outcome("Timeout")
        call_count = [0]
        def mock_chat(system, user, **kwargs):
            call_count[0] += 1
            return fail

        with patch("apps.tg.services.openai_service.chat_text", side_effect=mock_chat):
            out = chat_text_validated(
                "sys", "usr",
                validator=_noop_validator,
                **self.BASE_KWARGS,
            )
        # Only one call — API error, no correction round
        assert call_count[0] == 1
        assert not out.ok

    def test_validator_kwargs_passed_through(self):
        """validator_kwargs are forwarded to the validator on both calls."""
        received = []
        def capturing_validator(text, **kwargs):
            received.append(kwargs)
            return ValidationResult(ok=True, score=1.0)

        good = _ok_text("some text")
        with patch("apps.tg.services.openai_service.chat_text", return_value=good):
            chat_text_validated(
                "sys", "usr",
                validator=capturing_validator,
                validator_kwargs={"measurement_key": "pressure", "actual_value": 42.0},
                **self.BASE_KWARGS,
            )
        assert received[0]["measurement_key"] == "pressure"
        assert received[0]["actual_value"] == 42.0


# ---------------------------------------------------------------------------
# chat_json_validated — self-correction flow
# ---------------------------------------------------------------------------

class TestChatJsonValidatedPipeline:
    """Tests for the JSON-based self-correction pipeline."""

    BASE_KWARGS = dict(
        model="gpt-4o-mini",
        temperature=0.1,
        schema_description="{}",
        feature="test",
        user_id=None,
        project_id=None,
    )

    def _good_data(self):
        return {
            "summary": "All systems nominal across 3 monitored assets.",
            "statistics": [{"metric": "pwp", "mean": 100.0, "std_dev": 5.0, "min": 90.0, "max": 115.0, "normal_range": "100 ± 2σ → [90, 110]"}],
            "anomalies": [],
            "alerts": [],
            "trends": [{"metric": "pwp", "type": "stable", "description": "Stable over period."}],
            "recommendations": ["Continue standard monitoring schedule."],
        }

    def test_returns_valid_json_immediately(self):
        data = self._good_data()
        good = _ok_json(data)
        with patch("apps.tg.services.openai_service.chat_json", return_value=good):
            out = chat_json_validated(
                "sys", "usr",
                validator=lambda d, **kw: ValidationResult(ok=True, score=1.0),
                **self.BASE_KWARGS,
            )
        assert out.ok
        assert out.data["summary"] == data["summary"]

    def test_correction_fires_on_validation_failure(self):
        bad_data = {"summary": "x"}   # missing required fields
        good_data = self._good_data()
        bad = _ok_json(bad_data)
        good = _ok_json(good_data)
        call_count = [0]

        def mock_chat_json(system, user, **kwargs):
            call_count[0] += 1
            return bad if call_count[0] == 1 else good

        with patch("apps.tg.services.openai_service.chat_json", side_effect=mock_chat_json):
            out = chat_json_validated(
                "sys", "usr",
                validator=validate_structured_analysis,
                **self.BASE_KWARGS,
            )
        assert call_count[0] == 2
        assert out.ok

    def test_correction_prompt_injected_into_second_call(self):
        """The correction prompt from the validator must appear in the second call's user message."""
        bad_data = {"summary": "x"}
        call_user_msgs = []
        call_count = [0]

        def mock_chat_json(system, user, **kwargs):
            call_user_msgs.append(user)
            call_count[0] += 1
            if call_count[0] == 1:
                return _ok_json(bad_data)
            return _ok_json(self._good_data())

        with patch("apps.tg.services.openai_service.chat_json", side_effect=mock_chat_json):
            chat_json_validated(
                "sys", "usr",
                validator=validate_structured_analysis,
                **self.BASE_KWARGS,
            )

        assert len(call_user_msgs) == 2
        # The second message should contain quality issue language from the validator
        second_msg = call_user_msgs[1].lower()
        assert any(kw in second_msg for kw in ("issue", "fix", "missing", "correct"))

    def test_api_failure_on_first_call_not_retried(self):
        fail = _fail_outcome("Model overloaded")
        call_count = [0]
        def mock_chat_json(system, user, **kwargs):
            call_count[0] += 1
            return fail

        with patch("apps.tg.services.openai_service.chat_json", side_effect=mock_chat_json):
            out = chat_json_validated("sys", "usr", **self.BASE_KWARGS)
        assert call_count[0] == 1
        assert not out.ok

    def test_returns_better_of_original_vs_corrected(self):
        """When corrected response scores higher, it is returned."""
        data_a = {"summary": "x"}   # bad — low score
        data_b = self._good_data()  # good — high score

        call_count = [0]
        def mock_chat_json(system, user, **kwargs):
            call_count[0] += 1
            return _ok_json(data_a) if call_count[0] == 1 else _ok_json(data_b)

        with patch("apps.tg.services.openai_service.chat_json", side_effect=mock_chat_json):
            out = chat_json_validated(
                "sys", "usr",
                validator=validate_structured_analysis,
                **self.BASE_KWARGS,
            )
        assert out.ok
        assert out.data["summary"] == data_b["summary"]

    def test_no_correction_when_no_validator_provided(self):
        """Without a validator, the raw output is returned immediately."""
        data = {"summary": "x"}
        call_count = [0]
        def mock_chat_json(system, user, **kwargs):
            call_count[0] += 1
            return _ok_json(data)

        with patch("apps.tg.services.openai_service.chat_json", side_effect=mock_chat_json):
            out = chat_json_validated("sys", "usr", **self.BASE_KWARGS)
        assert call_count[0] == 1
        assert out.ok


# ---------------------------------------------------------------------------
# End-to-end validator integration
# ---------------------------------------------------------------------------

class TestValidatorCorrectionPromptIntegration:
    """
    Verify that validator correction prompts are actionable enough to fix the issue
    when re-used as part of the second-call user message.
    """

    def test_structured_analysis_correction_targets_specific_issues(self):
        data = {
            "summary": "A" * 25,
            "statistics": [{"metric": "pwp", "mean": "not-a-number", "std_dev": 5.0, "min": 0.0, "max": 10.0, "normal_range": "ok"}],
            "anomalies": [{"timestamp": "t1", "metric": "pwp", "value": 5.0, "z_score": 1.5, "expected_range": "[0,10]", "reason": "small deviation observed here"}],
            "alerts": [],
            "trends": [{"metric": "pwp", "type": "rising", "description": "Going up."}],
            "recommendations": ["Check it out please."],
        }
        r = validate_structured_analysis(data)
        assert not r.ok
        # Correction prompt must mention the specific issues
        assert "mean" in r.correction_prompt or "number" in r.correction_prompt
        assert "z_score" in r.correction_prompt or "threshold" in r.correction_prompt or "3.0" in r.correction_prompt

    def test_alert_explanation_correction_targets_structure(self):
        text = "The value went up and exceeded threshold. Something happened."
        r = validate_alert_explanation(
            text,
            measurement_key="pore_water_pressure",
            actual_value=300.0,
            threshold_value=250.0,
        )
        assert not r.ok
        assert "TRIGGER" in r.correction_prompt or "trigger" in r.correction_prompt.lower()
        assert "pore_water_pressure" in r.correction_prompt or "pore water pressure" in r.correction_prompt

    def test_monitoring_summary_correction_targets_structure(self):
        text = "Things look OK today."
        r = validate_monitoring_summary(text, has_alerts=True)
        assert not r.ok
        assert "alert" in r.correction_prompt.lower() or "OUTPUT STRUCTURE" in r.correction_prompt

    def test_report_draft_correction_mentions_missing_fields(self):
        data = {
            "executive_summary": "Good period with no major issues across all sites.",
        }
        r = validate_report_draft(data)
        assert not r.ok
        # Should mention at least one of the missing required fields
        missing_fields = ["notable_observations", "alerts_and_deviations", "operational_concerns", "recommended_follow_up"]
        assert any(f in r.correction_prompt for f in missing_fields)


# ---------------------------------------------------------------------------
# Score-based response selection
# ---------------------------------------------------------------------------

class TestScoreBasedSelection:
    """
    Verify that the pipeline returns whichever response scored higher
    (original vs corrected), even when the corrected one also fails validation.
    """

    def test_keeps_original_when_corrected_scores_lower(self):
        """
        If both original and corrected fail validation but original scored higher,
        original should be returned.
        """
        score_map = {"first": 0.7, "second": 0.3}
        call_count = [0]

        def mock_chat_text(system, user, **kwargs):
            call_count[0] += 1
            o = ChatOutcome.__new__(ChatOutcome)
            o.ok = True
            o.text = "first" if call_count[0] == 1 else "second"
            o.data = None
            o.error_message = None
            return o

        def scoring_validator(text, **kwargs):
            score = score_map.get(text, 0.5)
            return ValidationResult(ok=False, score=score, issues=["x"], correction_prompt="Fix.")

        with patch("apps.tg.services.openai_service.chat_text", side_effect=mock_chat_text):
            out = chat_text_validated(
                "sys", "usr",
                validator=scoring_validator,
                model="gpt-4o-mini",
                temperature=0.2,
                feature="test",
                user_id=None,
                project_id=None,
            )
        assert out.text == "first"

    def test_keeps_corrected_when_it_scores_higher(self):
        score_map = {"original": 0.3, "corrected": 0.9}
        call_count = [0]

        def mock_chat_text(system, user, **kwargs):
            call_count[0] += 1
            o = ChatOutcome.__new__(ChatOutcome)
            o.ok = True
            o.text = "original" if call_count[0] == 1 else "corrected"
            o.data = None
            o.error_message = None
            return o

        def scoring_validator(text, **kwargs):
            score = score_map.get(text, 0.5)
            ok = score >= 0.8
            return ValidationResult(ok=ok, score=score, issues=[] if ok else ["x"], correction_prompt="Fix.")

        with patch("apps.tg.services.openai_service.chat_text", side_effect=mock_chat_text):
            out = chat_text_validated(
                "sys", "usr",
                validator=scoring_validator,
                model="gpt-4o-mini",
                temperature=0.2,
                feature="test",
                user_id=None,
                project_id=None,
            )
        assert out.text == "corrected"
