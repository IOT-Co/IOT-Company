"""
Mark the seeded demo company as a sales/demo tenant (is_demo=True).
Safe to run after seed_demo. Idempotent.
"""

from django.core.management.base import BaseCommand

from apps.tg.models import Company


class Command(BaseCommand):
    help = "Set is_demo on TESTOGAUGE Demo Corp (for demo ribbon and sales narrative)."

    def handle(self, *args, **options):
        updated = Company.objects.filter(name="TESTOGAUGE Demo Corp").update(is_demo=True)
        if updated:
            self.stdout.write(self.style.SUCCESS("Demo company flagged as sales/demo (is_demo=True)."))
        else:
            self.stdout.write(
                self.style.WARNING(
                    "No TESTOGAUGE Demo Corp found — run `python manage.py seed_demo` first."
                )
            )
