# TESTOGAUGE monitoring services

## Phase 1 (current)

- **`anomaly_detection.py`** — Pure statistical checks (z-score, rate spike, jump, drift). Swap implementations while keeping return shapes stable.
- **`predictive_engine.py`** — Linear slope projection and threshold proximity wording. Replace with seasonal models or ML later via the same `build_prediction` entry point.
- **`telemetry_ai.py`** — Orchestrates ingest follow-up; adjust batching/Celery scheduling here.
- **`summary_builder.py`** — Template-driven text; add LLM post-processing behind a flag if desired.
- **`assistant_compose.py` / `assistant_retrieval.py`** — Rule-based Q&A; keep retrieval strict and company-scoped.

## Phase 2 extension points

1. **`llm_provider.py`** — Implement `llm_compose_answer()` to return a string, or `None` to fall back to templates. Pass only structured dicts from `assistant_retrieval` (no raw SQL or PII beyond what operators already see in the dashboard).

2. **Anomaly core** — Introduce `anomaly_ml.py` (e.g. isolation forest, STL residuals) and call it from `telemetry_ai` when `settings.AI_ANOMALY_MODE == "ml"`, still persisting `AnomalyEvent` rows.

3. **Forecasting** — Replace slope extrapolation in `predictive_engine` with Prophet / statsmodels while preserving `PredictiveInsight` fields and cautious copy in `explanation`.

4. **Celery beat** — Add periodic `refresh_predictions_for_active_devices` if ingest is sparse.

Document new env flags in the main backend README when enabling Phase 2 features.
