"""
Mint JWT access/refresh for a dashboard user (same payload shape as POST /api/auth/login/).

  USE_SQLITE=1 python manage.py obtain_jwt --email owner@testogauge.local --password demo12345

Prints JSON to stdout; exit code 1 on bad credentials.
"""
from __future__ import annotations

import json
from argparse import ArgumentParser
from typing import Any

from django.contrib.auth import authenticate
from django.core.management.base import BaseCommand

from apps.tg.models import User
from apps.tg.serializers import TgTokenObtainPairSerializer, UserSerializer


class Command(BaseCommand):
    help = (
        "Authenticate a user and print access/refresh JWTs (and user) as JSON — "
        "equivalent to POST /api/auth/login/ without HTTP."
    )

    def add_arguments(self, parser: ArgumentParser) -> None:
        parser.add_argument("--email", required=True, help="User email (USERNAME_FIELD)")
        parser.add_argument("--password", required=True, help="Plain-text password")

    def handle(self, *args: Any, **options: Any) -> None:
        email = str(options["email"]).lower().strip()
        password = str(options["password"])
        if not email:
            self.stderr.write(self.style.ERROR("email is required."))
            raise SystemExit(1)

        user = authenticate(
            None,
            **{User.USERNAME_FIELD: email},
            password=password,
        )
        if user is None:
            self.stderr.write(self.style.ERROR("Invalid email or password."))
            raise SystemExit(1)

        refresh = TgTokenObtainPairSerializer.get_token(user)
        payload = {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
            "user": UserSerializer(user).data,
        }
        self.stdout.write(json.dumps(payload, indent=2))
