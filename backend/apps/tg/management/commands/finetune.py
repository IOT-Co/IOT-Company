"""
manage.py finetune — OpenAI fine-tuning pipeline CLI.

Subcommands:
  prepare   Build JSONL training file and print to stdout (or write to disk)
  upload    Upload training file to OpenAI and print the file_id
  start     Create a fine-tuning job from an uploaded file_id
  status    Poll a job by ID and print current status + fine_tuned_model when done
  activate  Print the env var instruction for wiring a completed model into the app

Examples:
  python manage.py finetune prepare --feature alert_explain
  python manage.py finetune prepare --feature all --output /tmp/finetune/
  python manage.py finetune upload  --feature alert_explain
  python manage.py finetune start   --feature alert_explain --file-id file-abc123
  python manage.py finetune start   --feature alert_explain  # upload + start in one step
  python manage.py finetune status  --job-id ftjob-abc123
  python manage.py finetune activate --feature alert_explain --model ft:gpt-4o-mini-2024-07-18:acme:tg-alert-explain:abc123
"""
from __future__ import annotations

import os
import sys
import json

from django.core.management.base import BaseCommand, CommandError

from apps.tg.services.finetune_service import (
    FEATURE_ENV_VARS,
    activate_model,
    get_job_events,
    get_job_status,
    prepare_jsonl,
    start_fine_tune_job,
    upload_training_file,
)

ALL_FEATURES = list(FEATURE_ENV_VARS.keys())


class Command(BaseCommand):
    help = "OpenAI fine-tuning pipeline: prepare → upload → start → status → activate"

    def add_arguments(self, parser):
        sub = parser.add_subparsers(dest="subcommand", required=True)

        # --- prepare ---
        p = sub.add_parser("prepare", help="Generate JSONL training data")
        p.add_argument(
            "--feature",
            default="all",
            choices=ALL_FEATURES + ["all"],
            help="Feature to prepare (default: all)",
        )
        p.add_argument(
            "--output",
            default=None,
            metavar="DIR",
            help="Write JSONL files to this directory instead of stdout",
        )

        # --- upload ---
        u = sub.add_parser("upload", help="Upload JSONL training file to OpenAI")
        u.add_argument(
            "--feature",
            required=True,
            choices=ALL_FEATURES + ["all"],
            help="Feature to upload",
        )
        u.add_argument(
            "--input",
            default=None,
            metavar="FILE",
            help="Read JSONL from this file (default: generate in-memory)",
        )

        # --- start ---
        s = sub.add_parser("start", help="Start a fine-tuning job")
        s.add_argument(
            "--feature",
            required=True,
            choices=ALL_FEATURES,
            help="Feature to fine-tune",
        )
        s.add_argument(
            "--file-id",
            default=None,
            dest="file_id",
            help="OpenAI file_id from a prior upload (omit to upload automatically)",
        )
        s.add_argument(
            "--base-model",
            default=None,
            dest="base_model",
            help="Base model for fine-tuning (default: OPENAI_FINE_TUNE_BASE_MODEL setting)",
        )

        # --- status ---
        st = sub.add_parser("status", help="Poll a fine-tuning job's status")
        st.add_argument("--job-id", required=True, dest="job_id", help="Fine-tuning job ID (ftjob-...)")
        st.add_argument("--events", action="store_true", help="Also print recent job events")

        # --- activate ---
        a = sub.add_parser("activate", help="Print env var instruction for a completed model")
        a.add_argument("--feature", required=True, choices=ALL_FEATURES)
        a.add_argument("--model", required=True, help="Fine-tuned model ID (ft:gpt-4o-mini:...)")

    # ------------------------------------------------------------------

    def handle(self, *args, **options):
        cmd = options["subcommand"]
        if cmd == "prepare":
            self._prepare(options)
        elif cmd == "upload":
            self._upload(options)
        elif cmd == "start":
            self._start(options)
        elif cmd == "status":
            self._status(options)
        elif cmd == "activate":
            self._activate(options)
        else:
            raise CommandError(f"Unknown subcommand: {cmd}")

    # ------------------------------------------------------------------
    # prepare
    # ------------------------------------------------------------------

    def _prepare(self, options):
        features = ALL_FEATURES if options["feature"] == "all" else [options["feature"]]
        out_dir = options["output"]
        if out_dir:
            os.makedirs(out_dir, exist_ok=True)

        for feature in features:
            result = prepare_jsonl(feature)
            if not result.ok:
                self.stderr.write(self.style.ERROR(f"[{feature}] {result.error}"))
                continue

            jsonl = result.data["jsonl"]
            count = result.data["count"]

            if out_dir:
                path = os.path.join(out_dir, f"tg_finetune_{feature}.jsonl")
                with open(path, "w", encoding="utf-8") as f:
                    f.write(jsonl)
                self.stdout.write(
                    self.style.SUCCESS(f"[{feature}] {count} examples → {path}")
                )
            else:
                self.stdout.write(f"\n# === {feature} ({count} examples) ===\n")
                self.stdout.write(jsonl)

    # ------------------------------------------------------------------
    # upload
    # ------------------------------------------------------------------

    def _upload(self, options):
        features = ALL_FEATURES if options["feature"] == "all" else [options["feature"]]
        input_file = options.get("input")

        for feature in features:
            if input_file:
                with open(input_file, "r", encoding="utf-8") as f:
                    jsonl = f.read()
            else:
                result = prepare_jsonl(feature)
                if not result.ok:
                    self.stderr.write(self.style.ERROR(f"[{feature}] prepare failed: {result.error}"))
                    continue
                jsonl = result.data["jsonl"]

            up = upload_training_file(feature, jsonl)
            if not up.ok:
                self.stderr.write(self.style.ERROR(f"[{feature}] upload failed: {up.error}"))
                continue

            self.stdout.write(
                self.style.SUCCESS(
                    f"[{feature}] uploaded {up.data['bytes']} bytes → file_id: {up.data['file_id']}"
                )
            )

    # ------------------------------------------------------------------
    # start
    # ------------------------------------------------------------------

    def _start(self, options):
        feature = options["feature"]
        file_id = options.get("file_id")
        base_model = options.get("base_model")

        if not file_id:
            self.stdout.write(f"[{feature}] No --file-id provided — uploading now...")
            prep = prepare_jsonl(feature)
            if not prep.ok:
                raise CommandError(f"prepare failed: {prep.error}")
            up = upload_training_file(feature, prep.data["jsonl"])
            if not up.ok:
                raise CommandError(f"upload failed: {up.error}")
            file_id = up.data["file_id"]
            self.stdout.write(self.style.SUCCESS(f"[{feature}] uploaded → {file_id}"))

        job = start_fine_tune_job(feature, file_id, base_model=base_model)
        if not job.ok:
            raise CommandError(f"[{feature}] job creation failed: {job.error}")

        self.stdout.write(
            self.style.SUCCESS(
                f"[{feature}] fine-tuning job started:\n"
                f"  job_id : {job.data['job_id']}\n"
                f"  status : {job.data['status']}\n"
                f"  model  : {job.data['model']}\n\n"
                f"Poll with:\n"
                f"  python manage.py finetune status --job-id {job.data['job_id']}"
            )
        )

    # ------------------------------------------------------------------
    # status
    # ------------------------------------------------------------------

    def _status(self, options):
        job_id = options["job_id"]
        result = get_job_status(job_id)
        if not result.ok:
            raise CommandError(f"status failed: {result.error}")

        d = result.data
        self.stdout.write(f"job_id        : {d['job_id']}")
        self.stdout.write(f"status        : {d['status']}")
        self.stdout.write(f"base model    : {d['model']}")
        self.stdout.write(f"trained tokens: {d['trained_tokens']}")

        if d.get("fine_tuned_model"):
            self.stdout.write(
                self.style.SUCCESS(f"fine_tuned_model: {d['fine_tuned_model']}\n")
            )
            self.stdout.write("Activate with:")
            for feature, env_var in FEATURE_ENV_VARS.items():
                self.stdout.write(
                    f"  python manage.py finetune activate --feature {feature} --model {d['fine_tuned_model']}"
                )
        else:
            self.stdout.write(f"fine_tuned_model: (not ready yet — status is {d['status']})")
            if d.get("error"):
                self.stderr.write(self.style.ERROR(f"job error: {d['error']}"))

        if options.get("events"):
            ev = get_job_events(job_id)
            if ev.ok:
                self.stdout.write("\nRecent events:")
                for e in ev.data["events"]:
                    self.stdout.write(f"  [{e['level']}] {e['message']}")

    # ------------------------------------------------------------------
    # activate
    # ------------------------------------------------------------------

    def _activate(self, options):
        feature = options["feature"]
        model_id = options["model"]
        result = activate_model(feature, model_id)
        if not result.ok:
            raise CommandError(result.error)

        d = result.data
        self.stdout.write(self.style.SUCCESS(f"\nTo activate the fine-tuned model for '{feature}':\n"))
        self.stdout.write(f"  {d['instruction']}\n")
        self.stdout.write(
            "Then restart Django (and Celery workers) to pick up the new env var.\n"
        )
        self.stdout.write(
            f"The app will automatically use the fine-tuned model for all '{feature}' requests.\n"
        )
