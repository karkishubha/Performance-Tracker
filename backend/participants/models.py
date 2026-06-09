from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models

from core.models import TimeStampedUUIDModel


class ParticipantProfile(TimeStampedUUIDModel):
    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        COMPLETED = "completed", "Completed"
        PAUSED = "paused", "Paused"
        WITHDRAWN = "withdrawn", "Withdrawn"

    participant_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    linked_user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="participant_profile")
    project_title = models.CharField(max_length=255)
    thematic_area = models.CharField(max_length=120)
    organization_name = models.CharField(max_length=255)
    district = models.CharField(max_length=120)
    municipality = models.CharField(max_length=120)
    project_description = models.TextField(blank=True)
    overall_goal = models.TextField(blank=True)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    current_status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.linked_user.get_full_name()} - {self.project_title}"
