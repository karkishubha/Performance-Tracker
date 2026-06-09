from __future__ import annotations

from django.db import models

from core.models import TimeStampedUUIDModel


class Achievement(TimeStampedUUIDModel):
    class Category(models.TextChoices):
        AWARD = "award", "Award"
        RECOGNITION = "recognition", "Recognition"
        FUNDING = "funding", "Funding"
        PARTNERSHIP = "partnership", "Partnership"
        MEDIA_COVERAGE = "media_coverage", "Media Coverage"
        TRAINING = "training", "Training"
        PROGRAM_OUTPUT = "program_output", "Program Output"
        COMMUNITY_IMPACT = "community_impact", "Community Impact"
        OTHER = "other", "Other"

    participant = models.ForeignKey("participants.ParticipantProfile", on_delete=models.CASCADE, related_name="achievements")
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=40, choices=Category.choices, default=Category.OTHER)
    achievement_date = models.DateField()
    evidence_document = models.FileField(upload_to="evidence/", blank=True, null=True)

    class Meta:
        ordering = ["-achievement_date", "-created_at"]

    def __str__(self) -> str:
        return self.title
