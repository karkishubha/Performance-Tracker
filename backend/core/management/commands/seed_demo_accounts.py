from __future__ import annotations

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from mentoring.models import MentorAssignment
from participants.models import ParticipantProfile


class Command(BaseCommand):
    help = "Create local demo accounts for ALN performance tracking."

    def handle(self, *args, **options):
        User = get_user_model()

        demo_users = [
            ("admin@aln.local", "Admin", "User", "admin", "Admin@12345"),
            ("mentor@aln.local", "Mentor", "User", "mentor", "Mentor@12345"),
            ("participant@aln.local", "Participant", "User", "participant", "Participant@12345"),
        ]

        for email, first_name, last_name, role, password in demo_users:
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    "first_name": first_name,
                    "last_name": last_name,
                    "role": role,
                    "is_active": True,
                },
            )
            if created:
                user.set_password(password)
                user.save(update_fields=["password"])
                self.stdout.write(self.style.SUCCESS(f"Created {role} user: {email}"))
            else:
                self.stdout.write(self.style.WARNING(f"{role.title()} user already exists: {email}"))

        participant_user = User.objects.get(email="participant@aln.local")
        mentor_user = User.objects.get(email="mentor@aln.local")

        profile, profile_created = ParticipantProfile.objects.get_or_create(
            linked_user=participant_user,
            defaults={
                "project_title": "Youth Accountability Project",
                "thematic_area": "Civic Engagement",
                "organization_name": "ALN Demo Cohort",
                "district": "Kathmandu",
                "municipality": "Kathmandu Metropolitan City",
                "project_description": "Demo participant created for local testing.",
                "overall_goal": "Demonstrate the performance tracking workflow.",
                "start_date": timezone.now().date(),
                "current_status": ParticipantProfile.Status.ACTIVE,
            },
        )
        if profile_created:
            self.stdout.write(self.style.SUCCESS("Created participant profile for participant@aln.local"))
        else:
            self.stdout.write(self.style.WARNING("Participant profile already exists"))

        assignment, assignment_created = MentorAssignment.objects.get_or_create(
            mentor=mentor_user,
            participant=profile,
        )
        if assignment_created:
            self.stdout.write(self.style.SUCCESS("Created mentor assignment for mentor@aln.local -> participant@aln.local"))
        else:
            self.stdout.write(self.style.WARNING("Mentor assignment already exists"))

        self.stdout.write(self.style.SUCCESS("\nDemo credentials:"))
        self.stdout.write(self.style.SUCCESS("Admin -> admin@aln.local / Admin@12345"))
        self.stdout.write(self.style.SUCCESS("Mentor -> mentor@aln.local / Mentor@12345"))
        self.stdout.write(self.style.SUCCESS("Participant -> participant@aln.local / Participant@12345"))
