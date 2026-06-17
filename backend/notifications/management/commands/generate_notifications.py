from __future__ import annotations

from django.core.management.base import BaseCommand

from notifications.services import generate_notifications


class Command(BaseCommand):
    help = "Generate reminder/attention notifications from current program data."

    def handle(self, *args, **options):
        count = generate_notifications()
        self.stdout.write(self.style.SUCCESS(f"Created {count} new notification(s)."))
