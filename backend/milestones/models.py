from __future__ import annotations

from django.db import models

from core.models import TimeStampedUUIDModel


class Milestone(TimeStampedUUIDModel):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        ACHIEVED = "achieved", "Achieved"
        MISSED = "missed", "Missed"

    participant = models.ForeignKey("participants.ParticipantProfile", on_delete=models.CASCADE, related_name="milestones")
    milestone_title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    target_date = models.DateField(null=True, blank=True)
    achieved_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)

    class Meta:
        ordering = ["target_date", "-created_at"]

    def __str__(self) -> str:
        return self.milestone_title
