# pyright: reportUnknownMemberType=none
# Django ORM fields are descriptors; pyright often reports unknown member types on model instances.
"""
Create or repair a Django superuser for local/Docker dev.

Only runs when SEED_DEV_SUPERUSER=1 (or true/yes/on). Safe to call on every API container start.
Optional: SEED_DEV_SUPERUSER_RESET_PASSWORD=1 always resets password to demo12345 for admin@testogauge.local.
"""
import os
from typing import final, override

from django.core.management.base import BaseCommand

from apps.tg.models import User

DEV_ADMIN_EMAIL = "admin@testogauge.local"
DEV_ADMIN_PASSWORD = "demo12345"


def _truthy_env(name: str) -> bool:
    return os.environ.get(name, "").strip().lower() in ("1", "true", "yes", "on")


@final
class Command(BaseCommand):
    help = (
        "If SEED_DEV_SUPERUSER is set, ensure admin@testogauge.local can use /admin/: "
        "create, or promote inactive/non-staff users, or reset password when "
        "SEED_DEV_SUPERUSER_RESET_PASSWORD=1."
    )

    @override
    def handle(self, *args: object, **options: object) -> None:
        if not _truthy_env("SEED_DEV_SUPERUSER"):
            return

        reset_pw = _truthy_env("SEED_DEV_SUPERUSER_RESET_PASSWORD")

        try:
            user = User.objects.get(email=DEV_ADMIN_EMAIL)
        except User.DoesNotExist:
            _ = User.objects.create_superuser(DEV_ADMIN_EMAIL, DEV_ADMIN_PASSWORD)
            self.stdout.write(
                self.style.SUCCESS(
                    f"Django admin user created: {DEV_ADMIN_EMAIL} / {DEV_ADMIN_PASSWORD} — open /admin/"
                )
            )
            return

        needs_promotion = not (
            user.is_active and user.is_staff and user.is_superuser
        )

        if needs_promotion:
            user.is_active = True
            user.is_staff = True
            user.is_superuser = True
            user.set_password(DEV_ADMIN_PASSWORD)
            user.save(
                update_fields=["is_active", "is_staff", "is_superuser", "password"]
            )
            self.stdout.write(
                self.style.SUCCESS(
                    f"Promoted {DEV_ADMIN_EMAIL} to active superuser; password set to dev default."
                )
            )
            return

        if reset_pw:
            user.set_password(DEV_ADMIN_PASSWORD)
            user.save(update_fields=["password"])
            self.stdout.write(
                self.style.SUCCESS(
                    f"Reset password for {DEV_ADMIN_EMAIL} (SEED_DEV_SUPERUSER_RESET_PASSWORD=1)."
                )
            )
            return

        if not user.check_password(DEV_ADMIN_PASSWORD):
            user.set_password(DEV_ADMIN_PASSWORD)
            user.save(update_fields=["password"])
            self.stdout.write(
                self.style.SUCCESS(
                    f"Reset password for {DEV_ADMIN_EMAIL} (hash did not match dev default)."
                )
            )
            return

        self.stdout.write(
            self.style.NOTICE(
                f"Superuser {DEV_ADMIN_EMAIL} already OK; skipping "
                + "(set SEED_DEV_SUPERUSER_RESET_PASSWORD=1 to force re-hash)."
            )
        )
