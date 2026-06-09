from __future__ import annotations

from django.conf import settings
from django.db import models

from core.models import TimeStampedUUIDModel


class MentorAssignment(TimeStampedUUIDModel):
    mentor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mentorship_assignments")
    participant = models.ForeignKey("participants.ParticipantProfile", on_delete=models.CASCADE, related_name="mentor_assignments")
    assigned_date = models.DateField(auto_now_add=True)

    class Meta:
        unique_together = ("mentor", "participant")
        ordering = ["-assigned_date"]

    def __str__(self) -> str:
        return f"{self.mentor} -> {self.participant}"


class ProgressUpdate(TimeStampedUUIDModel):
    participant = models.ForeignKey("participants.ParticipantProfile", on_delete=models.CASCADE, related_name="progress_updates")
    mentor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="progress_updates")
    update_date = models.DateField(auto_now_add=True)
    summary = models.TextField()
    challenges = models.TextField(blank=True)
    lessons_learned = models.TextField(blank=True)
    next_steps = models.TextField(blank=True)

    class Meta:
        ordering = ["-update_date", "-created_at"]

    def __str__(self) -> str:
        return f"Progress update for {self.participant}"


class MentorNote(TimeStampedUUIDModel):
    participant = models.ForeignKey("participants.ParticipantProfile", on_delete=models.CASCADE, related_name="mentor_notes")
    mentor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mentor_notes")
    note = models.TextField()

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Note for {self.participant}"
