from __future__ import annotations

from django.db import models

from core.models import TimeStampedUUIDModel


class Activity(TimeStampedUUIDModel):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        ONGOING = "ongoing", "Ongoing"
        COMPLETED = "completed", "Completed"

    goal = models.ForeignKey("goals.Goal", on_delete=models.CASCADE, related_name="activities")
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    due_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    completion_percentage = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["due_date", "-created_at"]

    def __str__(self) -> str:
        return self.title
